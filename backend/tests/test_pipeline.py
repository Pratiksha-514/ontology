import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.core.ontology_manager import OntologyManager
from app.core.nlp_processor import NLPProcessor
from app.core.reasoning_engine import ReasoningEngine
from app.database.session import init_db

def run_tests():
    print("--- 1. Testing Database Initialization ---")
    init_db()
    print("Database initialization: SUCCESS")

    print("\n--- 2. Testing Ontology Manager ---")
    onto = OntologyManager()
    triples = onto.get_all_triples()
    print(f"Ontology Triples Loaded: {len(triples)}")
    facilities = onto.query_facilities()
    print(f"Facilities Found: {len(facilities)}")

    print("\n--- 3. Testing NLP Processor (spaCy) ---")
    nlp = NLPProcessor()
    test_query = "Recommend a quiet study place near me with pure veg food"
    res = nlp.extract_context(test_query)
    print(f"Query: {test_query}")
    print(f"Detected Slots: {res['slots']}")
    print(f"Extracted Entities Count: {len(res['entities'])}")

    print("\n--- 4. Testing Semantic Reasoning Engine (OWL-RL & Rules) ---")
    reasoner = ReasoningEngine(onto)
    user_prof = onto.get_user_profile()
    inferred, matched = reasoner.infer_contextual_recommendations(user_prof, res['slots'])
    print(f"Inferred Triples Count: {len(inferred)}")
    for t in inferred[:3]:
        print(f"  [Inferred]: {t['subject']} -> {t['predicate']} -> {t['object']}")
    print(f"Top Matched Facility: {matched[0]['name']} (Score: {matched[0]['context_score']})")

    print("\n--- 5. Testing React Flow Graph Transformation ---")
    rf_data = onto.to_react_flow_data(inferred_triples=inferred)
    print(f"React Flow Nodes: {len(rf_data['nodes'])}, Edges: {len(rf_data['edges'])}")

    print("\n==========================================")
    print(">>> ALL PIPELINE TESTS COMPLETED SUCCESSFULLY! <<<")
    print("==========================================")

if __name__ == "__main__":
    run_tests()

