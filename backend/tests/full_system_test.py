import sys
import os
import json
import time
import requests

sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.database.session import SessionLocal, init_db
from app.database.models import User, Conversation, Message, ContextSnapshot

def run_full_suite():
    print("=" * 65)
    print("      CONTEXTAI – FULL SYSTEM VERIFICATION SUITE")
    print("=" * 65)

    base_url = "http://127.0.0.1:8000"
    print(f"Target Server: {base_url}")

    # 1. Root & Health Check
    print("\n[TEST 1] Testing Health & Root API Endpoints...")
    res_root = requests.get(f"{base_url}/")
    assert res_root.status_code == 200, f"Root failed: {res_root.text}"
    print(f"  ✓ GET / -> 200 OK: {res_root.json()['project']}")

    res_health = requests.get(f"{base_url}/api/health")
    assert res_health.status_code == 200, f"Health check failed: {res_health.text}"
    health_data = res_health.json()
    assert health_data["status"] == "healthy"
    print(f"  ✓ GET /api/health -> 200 OK: DB={health_data['database']}, Ontology={health_data['ontology']}")

    # 2. Ontology Triples & Graph Endpoints
    print("\n[TEST 2] Testing Knowledge Graph & RDF Triple Store...")
    res_graph = requests.get(f"{base_url}/api/ontology/graph")
    assert res_graph.status_code == 200, f"Graph endpoint failed: {res_graph.text}"
    graph_data = res_graph.json()
    assert len(graph_data["nodes"]) > 0, "No nodes returned in graph"
    assert len(graph_data["edges"]) > 0, "No edges returned in graph"
    print(f"  ✓ GET /api/ontology/graph -> 200 OK: {len(graph_data['nodes'])} nodes, {len(graph_data['edges'])} edges")

    res_triples = requests.get(f"{base_url}/api/ontology/triples")
    assert res_triples.status_code == 200
    triples_data = res_triples.json()
    assert triples_data["total"] > 0
    print(f"  ✓ GET /api/ontology/triples -> 200 OK: {triples_data['total']} RDF triples in ontology")

    res_fac = requests.get(f"{base_url}/api/ontology/facilities")
    assert res_fac.status_code == 200
    fac_data = res_fac.json()
    assert fac_data["count"] > 0
    print(f"  ✓ GET /api/ontology/facilities -> 200 OK: {fac_data['count']} registered facilities")

    # 3. User Profile Management
    print("\n[TEST 3] Testing User Profile & Dynamic Context Setting...")
    res_prof = requests.get(f"{base_url}/api/user/profile")
    assert res_prof.status_code == 200
    user = res_prof.json()
    print(f"  ✓ GET /api/user/profile -> 200 OK (User: {user['full_name']}, Location: {user['current_location']})")

    # Update context profile to test dynamism
    update_payload = {
        "current_location": "JSPMCampus",
        "dietary_preference": "PrefVegetarian",
        "ambient_preference": "PrefQuiet",
        "current_activity": "ActStudy"
    }
    res_upd = requests.put(f"{base_url}/api/user/profile", json=update_payload)
    assert res_upd.status_code == 200
    updated_user = res_upd.json()
    assert updated_user["current_location"] == "JSPMCampus"
    print("  ✓ PUT /api/user/profile -> 200 OK: Dynamic context updated successfully")

    # 4. Contextual Chat & Semantic Reasoning Pipeline
    print("\n[TEST 4] Testing 7-Stage Context Awareness Pipeline via /api/chat...")
    test_queries = [
        "Recommend a quiet place to study nearby with pure veg snacks",
        "Where can I work on my coding project with high speed internet?",
        "Suggest a budget friendly lunch spot near JSPM campus"
    ]

    conv_id = None
    for idx, query in enumerate(test_queries, 1):
        payload = {
            "message": query,
            "conversation_id": conv_id,
            "user_id": user["id"]
        }
        t0 = time.time()
        res_chat = requests.post(f"{base_url}/api/chat", json=payload)
        t1 = time.time()
        assert res_chat.status_code == 200, f"Chat query failed: {res_chat.text}"
        chat_data = res_chat.json()
        conv_id = chat_data["conversation_id"]

        print(f"\n  [Query {idx}]: \"{query}\"")
        print(f"    - Execution Time: {chat_data['context']['execution_time_ms']} ms (Roundtrip: {round((t1-t0)*1000)} ms)")
        print(f"    - Detected Intent: {chat_data['context']['detected_intent']}")
        print(f"    - Extracted Entities ({len(chat_data['context']['extracted_entities'])}): {[e['text'] for e in chat_data['context']['extracted_entities']]}")
        print(f"    - Inferred Triples ({len(chat_data['context']['inferred_triples'])}): {[t['predicate'] for t in chat_data['context']['inferred_triples'][:3]]}...")
        print(f"    - Matched Facilities: {[f['name'] for f in chat_data['context']['matched_facilities']]}")
        print(f"    - Active Graph Elements: {len(chat_data['graph']['nodes'])} nodes, {len(chat_data['graph']['edges'])} edges")
        print(f"    - AI Response Excerpt: {chat_data['reply'][:120]}...")

    # 5. Database Persistence & Audit Snapshot
    print("\n[TEST 5] Testing Database Persistence & Audit Records...")
    db = SessionLocal()
    try:
        conv_count = db.query(Conversation).count()
        msg_count = db.query(Message).count()
        snap_count = db.query(ContextSnapshot).count()
        assert conv_count > 0, "No conversations recorded"
        assert msg_count >= 6, "Expected at least 6 messages"
        assert snap_count >= 3, "Expected at least 3 audit snapshots"

        last_snap = db.query(ContextSnapshot).order_by(ContextSnapshot.id.desc()).first()
        print(f"  ✓ Conversations stored: {conv_count}")
        print(f"  ✓ Messages stored: {msg_count}")
        print(f"  ✓ Audit Snapshots stored: {snap_count}")
        print(f"  ✓ Latest Snapshot: Query='{last_snap.raw_query[:40]}...', Inferred Triples={len(json.loads(last_snap.inferred_triples))}")
    finally:
        db.close()

    print("\n" + "=" * 65)
    print("      🎉 ALL TESTS PASSED! FULL SYSTEM IS 100% OPERATIONAL! ")
    print("=" * 65)

if __name__ == "__main__":
    run_full_suite()
