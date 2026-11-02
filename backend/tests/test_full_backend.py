import sys
import os
import time
import requests

sys.stdout.reconfigure(encoding='utf-8')

def test_complete_backend():
    base_url = "http://127.0.0.1:8000"
    print("=" * 70)
    print("   COMPLETE BACKEND VERIFICATION: ONTOLOGY + SPARQL + OWL-RL + CHAT")
    print("=" * 70)

    # 1. Health
    res = requests.get(f"{base_url}/api/health")
    assert res.status_code == 200
    print("[1] Health Check: SUCCESS ->", res.json())

    # 2. Schema Discovery: Classes & Properties
    res_cls = requests.get(f"{base_url}/api/ontology/classes")
    assert res_cls.status_code == 200
    classes = res_cls.json()
    print(f"[2] OWL Classes Found ({classes['count']}): {[c['name'] for c in classes['classes'][:5]]}...")

    res_props = requests.get(f"{base_url}/api/ontology/properties")
    assert res_props.status_code == 200
    props = res_props.json()
    print(f"[3] OWL Properties Found ({props['count']}): {[p['name'] for p in props['properties'][:5]]}...")

    # 3. Dynamic Triple Assertion and Deletion
    add_payload = {
        "subject": "InnovationLab",
        "predicate": "hasNoiseLevel",
        "object": "Silent",
        "is_literal": True
    }
    res_add = requests.post(f"{base_url}/api/ontology/triples", json=add_payload)
    assert res_add.status_code == 200
    print(f"[4] Add RDF Triple: SUCCESS -> {res_add.json()['message']}")

    del_payload = {
        "subject": "InnovationLab",
        "predicate": "hasNoiseLevel",
        "object": "Silent"
    }
    res_del = requests.delete(f"{base_url}/api/ontology/triples", json=del_payload)
    assert res_del.status_code == 200
    print(f"[5] Delete RDF Triple: SUCCESS -> {res_del.json()['message']}")

    # 4. Custom SPARQL Execution
    sparql_query = """
    PREFIX : <http://contextai.org/ontology#>
    SELECT ?name ?locName WHERE {
        ?fac a ?type .
        ?fac :hasName ?name .
        ?fac :locatedIn ?loc .
        ?loc :hasName ?locName .
    } LIMIT 5
    """
    res_sparql = requests.post(f"{base_url}/api/ontology/sparql", json={"query": sparql_query})
    assert res_sparql.status_code == 200
    sparql_res = res_sparql.json()
    assert sparql_res["count"] > 0
    print(f"[6] Arbitrary SPARQL Query: SUCCESS -> Retrieved {sparql_res['count']} rows")
    for r in sparql_res["results"][:3]:
        print(f"    - {r['name']} in {r['locName']}")

    # 5. OWL-RL Deductive Closure
    res_reason = requests.post(f"{base_url}/api/ontology/reason")
    assert res_reason.status_code == 200
    reason_data = res_reason.json()
    print(f"[7] OWL-RL Reasoning Closure: SUCCESS -> {reason_data['initial_triples']} initial -> {reason_data['final_triples']} final (+{reason_data['inferred_triples_count']} entailed)")

    # 6. Conversation Session Management
    res_conv_create = requests.post(f"{base_url}/api/user/conversations", json={"title": "Automated Test Session"})
    assert res_conv_create.status_code == 201
    new_conv = res_conv_create.json()
    conv_id = new_conv["id"]
    print(f"[8] Create Conversation: SUCCESS -> ID {conv_id} ({new_conv['title']})")

    # 7. Post Chat Message & Context Extraction
    chat_payload = {
        "message": "Find a quiet place to study nearby with pure veg snacks",
        "conversation_id": conv_id
    }
    res_chat = requests.post(f"{base_url}/api/chat", json=chat_payload)
    assert res_chat.status_code == 200
    chat_data = res_chat.json()
    print(f"[9] Process Contextual Query: SUCCESS")
    print(f"    - Latency: {chat_data['context']['execution_time_ms']} ms")
    print(f"    - Extracted Entities: {[e['text'] for e in chat_data['context']['extracted_entities']]}")
    print(f"    - Inferred Triples: {len(chat_data['context']['inferred_triples'])}")
    print(f"    - Matched Facilities: {[f['name'] for f in chat_data['context']['matched_facilities']]}")

    # 8. Retrieve Conversation History with Context Snapshot Audit
    res_history = requests.get(f"{base_url}/api/user/conversations/{conv_id}")
    assert res_history.status_code == 200
    hist_data = res_history.json()
    assert len(hist_data["messages"]) == 2
    snapshot = hist_data["messages"][1]["context_snapshot"]
    assert snapshot is not None
    print(f"[10] Conversation History & Audit: SUCCESS -> {len(hist_data['messages'])} messages retrieved with snapshot audit")

    # 9. Clean up conversation
    res_del_conv = requests.delete(f"{base_url}/api/user/conversations/{conv_id}")
    assert res_del_conv.status_code == 200
    print(f"[11] Delete Conversation: SUCCESS -> {res_del_conv.json()['message']}")

    print("\n" + "=" * 70)
    print("   ALL BACKEND REQUIREMENTS FULLY IMPLEMENTED AND VERIFIED!")
    print("=" * 70)

if __name__ == "__main__":
    test_complete_backend()

