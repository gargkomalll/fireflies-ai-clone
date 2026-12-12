from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from seed import seed_database


def _create_test_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)

    with TestingSession() as db:
        seed_database(db)
        # Run seed a second time to assert idempotency
        res2 = seed_database(db)
        assert res2["created_meetings"] == 0

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_seeded_meetings_and_filters():
    client = _create_test_client()
    r = client.get("/api/meetings")
    assert r.status_code == 200
    data = r.json()
    assert data["total"] == 8
    assert data["stats"]["total_meetings"] == 8
    assert len(data["items"]) == 8

    # Check each seeded meeting has >= 30 segments
    for item in data["items"]:
        assert item["segments_count"] >= 30

    # Search filter
    r_search = client.get("/api/meetings", params={"q": "Sprint"})
    assert r_search.status_code == 200
    assert r_search.json()["total"] == 1
    assert r_search.json()["items"][0]["title"] == "Sprint Planning"


def test_transcript_search_summary_and_action_items():
    client = _create_test_client()
    meetings = client.get("/api/meetings").json()["items"]
    meeting_id = meetings[0]["id"]

    tr = client.get(f"/api/meetings/{meeting_id}/transcript")
    assert tr.status_code == 200
    assert len(tr.json()) >= 30

    sr = client.get(f"/api/meetings/{meeting_id}/transcript/search", params={"q": "activation"})
    assert sr.status_code == 200

    sm = client.get(f"/api/meetings/{meeting_id}/summary")
    assert sm.status_code == 200
    assert len(sm.json()["chapters"]) >= 3

    # Create, update, delete action item
    ai_create = client.post(
        f"/api/meetings/{meeting_id}/action-items",
        json={"title": "Test action item", "assignee_name": "Komal Garg", "priority": "high"},
    )
    assert ai_create.status_code == 201
    ai_id = ai_create.json()["id"]

    ai_upd = client.put(f"/api/action-items/{ai_id}", json={"status": "completed"})
    assert ai_upd.status_code == 200
    assert ai_upd.json()["status"] == "completed"

    ai_del = client.delete(f"/api/action-items/{ai_id}")
    assert ai_del.status_code == 204


def test_manual_create_upload_and_cascade_delete():
    client = _create_test_client()

    # Create manual meeting
    res = client.post(
        "/api/meetings",
        json={
            "title": "Adhoc Architecture Chat",
            "meeting_date": "2026-12-10T10:00:00Z",
            "duration_seconds": 600,
            "source_type": "manual",
            "participants": ["Alice", "Bob"],
            "transcript_text": "[00:05] Alice: Let's review the schema.\n[00:20] Bob: We decided to use SQLite with cascade deletes.",
        },
    )
    assert res.status_code == 201
    created_id = res.json()["id"]

    # Upload VTT file to create meeting
    vtt_content = (
        "WEBVTT\n\n"
        "00:00:01.000 --> 00:00:05.000\n<v Alice>Hello from VTT</v>\n\n"
        "00:00:06.000 --> 00:00:12.000\n<v Bob>Confirmed timestamp parsing works.</v>\n"
    )
    up = client.post(
        "/api/meetings/upload",
        files={"file": ("demo.vtt", vtt_content.encode("utf-8"), "text/vtt")},
        data={"title": "Uploaded VTT Sync"},
    )
    assert up.status_code == 201
    vtt_id = up.json()["id"]

    # Invalid file extension
    bad = client.post(
        "/api/meetings/upload",
        files={"file": ("malware.exe", b"abc", "application/octet-stream")},
    )
    assert bad.status_code == 400

    # Delete and verify 404
    assert client.delete(f"/api/meetings/{created_id}").status_code == 204
    assert client.get(f"/api/meetings/{created_id}").status_code == 404
    assert client.delete(f"/api/meetings/{vtt_id}").status_code == 204


def test_global_search_and_ask_ai():
    client = _create_test_client()
    gs = client.get("/api/search", params={"q": "Northstar"})
    assert gs.status_code == 200
    assert gs.json()["total"] >= 1

    meetings = client.get("/api/meetings").json()["items"]
    ask = client.post(
        f"/api/meetings/{meetings[0]['id']}/ask",
        json={"question": "What happened with activation metrics?"},
    )
    assert ask.status_code == 200
    assert ask.json()["mode"] == "local_retrieval"
    assert len(ask.json()["citations"]) >= 1


def test_intelligence_soundbites_segment_edit_and_upload_edge_cases():
    client = _create_test_client()
    meetings = client.get("/api/meetings").json()["items"]
    mid = meetings[0]["id"]

    # 1. Conversation Intelligence (Talk Time, Smart Filters, Sentiment, Topics)
    intel = client.get(f"/api/meetings/{mid}/intelligence")
    assert intel.status_code == 200
    intel_data = intel.json()
    assert len(intel_data["speakers"]) >= 3
    assert "questions" in intel_data["smart_filters"]
    assert "positive_count" in intel_data["sentiment"]

    # 2. Soundbites CRUD
    sb_create = client.post(
        f"/api/meetings/{mid}/soundbites",
        json={"title": "Key Metric Clip", "start_time": 10.0, "end_time": 28.0, "speaker_name": "Komal Garg"},
    )
    assert sb_create.status_code == 201
    sb_id = sb_create.json()["id"]
    assert len(client.get(f"/api/meetings/{mid}/soundbites").json()) >= 1
    assert client.delete(f"/api/soundbites/{sb_id}").status_code == 204

    # 3. Inline transcript segment edit
    segs = client.get(f"/api/meetings/{mid}/transcript").json()
    seg_id = segs[0]["id"]
    patch_res = client.patch(
        f"/api/meetings/{mid}/transcript/{seg_id}",
        json={"speaker_name": "Komal Garg", "text": "Edited transcript line for verification."},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["text"] == "Edited transcript line for verification."

    # 4. Upload edge cases (empty file, malformed JSON, >5 MB, 404 meeting)
    assert client.post("/api/meetings/upload", files={"file": ("empty.txt", b"", "text/plain")}).status_code == 400
    assert client.post("/api/meetings/upload", files={"file": ("bad.json", b"{not valid json", "application/json")}).status_code == 400
    oversized = b"a" * (5 * 1024 * 1024 + 1)
    assert client.post("/api/meetings/upload", files={"file": ("big.txt", oversized, "text/plain")}).status_code == 400
    assert client.get("/api/meetings/999999").status_code == 404

    # 5. Bracketed HH:MM:SS + speaker parsing (with UTF-8 BOM)
    txt_bom = "\ufeff[00:00:05] Sarah Chen: Good morning everyone.\n[00:00:18] David Lee: Let's review metrics."
    up_txt = client.post(
        "/api/meetings/upload",
        files={"file": ("standup.txt", txt_bom.encode("utf-8"), "text/plain")},
    )
    assert up_txt.status_code == 201
    up_id = up_txt.json()["id"]
    segs_txt = client.get(f"/api/meetings/{up_id}/transcript").json()
    assert segs_txt[0]["speaker_name"] == "Sarah Chen"
    assert segs_txt[0]["start_time"] == 5.0
    assert segs_txt[0]["text"] == "Good morning everyone."
    assert segs_txt[1]["speaker_name"] == "David Lee"
    assert client.delete(f"/api/meetings/{up_id}").status_code == 204


