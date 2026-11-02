from typing import List, Dict, Any, Tuple
from rdflib import Graph, URIRef, Literal, RDF, RDFS
import owlrl
from app.core.ontology_manager import OntologyManager, CONTEXT

class ReasoningEngine:
    def __init__(self, onto_mgr: OntologyManager = None):
        self.onto_mgr = onto_mgr or OntologyManager()

    def run_owl_rl_deduction(self, base_graph: Graph = None) -> Tuple[Graph, int, int]:
        """
        Executes standard W3C OWL 2 RL deductive reasoning closure
        over the RDFLib graph, deriving all semantic entailments.
        """
        target_graph = base_graph if base_graph is not None else self.onto_mgr.get_graph()
        initial_count = len(target_graph)
        try:
            owlrl.DeductiveClosure(owlrl.OWLRL_Semantics).expand(target_graph)
            final_count = len(target_graph)
            print(f"[ReasoningEngine] OWL-RL Semantics applied: {initial_count} -> {final_count} triples ({final_count - initial_count} deduced).")
            return target_graph, initial_count, final_count
        except Exception as e:
            print(f"[ReasoningEngine] OWL-RL reasoning notice: {e}")
            return target_graph, initial_count, len(target_graph)

    def infer_contextual_recommendations(
        self,
        user_profile: Dict[str, Any],
        detected_context: Dict[str, Any]
    ) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
        """
        Applies semantic rule reasoning for context awareness:
        1. Transitive Location Reasoning (e.g. CentralLibrary in JSPMCampus in Wagholi in Pune)
        2. Preference Compatibility (Diet, Budget, Ambient)
        3. Activity-Facility Suitability
        4. Composite Context-Aware Recommendation Scoring
        """
        g = self.onto_mgr.get_graph()
        inferred_triples = []
        matched_facilities = []

        # 1. Transitive Location Closure
        location_subgraph = {}
        for s, p, o in g.triples((None, CONTEXT.locatedIn, None)):
            s_clean = self.onto_mgr._clean_uri(s)
            o_clean = self.onto_mgr._clean_uri(o)
            location_subgraph[s_clean] = o_clean

        def get_all_ancestor_locations(loc: str) -> List[str]:
            chain = []
            curr = loc
            while curr in location_subgraph and curr not in chain:
                chain.append(location_subgraph[curr])
                curr = location_subgraph[curr]
            return chain

        # 2. Extract active user context & query context
        def normalize_key(val: str, default: str) -> str:
            val_lower = val.lower() if val else ""
            if "health" in val_lower or "medical" in val_lower or "pain" in val_lower or "doctor" in val_lower or "clinic" in val_lower or "hospital" in val_lower:
                return "ActHealthcare"
            elif "gym" in val_lower or "fitness" in val_lower or "workout" in val_lower or "exercise" in val_lower:
                return "ActFitness"
            elif "veg" in val_lower and "non" not in val_lower:
                return "PrefVegetarian"
            elif "non" in val_lower:
                return "PrefNonVeg"
            elif "vegan" in val_lower:
                return "PrefVegan"
            elif "quiet" in val_lower or "silent" in val_lower:
                return "PrefQuiet"
            elif "live" in val_lower or "social" in val_lower:
                return "PrefLively"
            elif "low" in val_lower or "cheap" in val_lower or "budget" in val_lower:
                return "PrefLowBudget"
            elif "study" in val_lower:
                return "ActStudy"
            elif "code" in val_lower or "coding" in val_lower or "project" in val_lower:
                return "ActCoding"
            elif "food" in val_lower or "dining" in val_lower or "eat" in val_lower:
                return "ActDining"
            elif "meet" in val_lower:
                return "ActMeeting"
            elif "jspm" in val_lower or "campus" in val_lower:
                return "JSPMCampus"
            elif "wagholi" in val_lower:
                return "Wagholi"
            elif "kothrud" in val_lower:
                return "Kothrud"
            elif "hinjawadi" in val_lower or "hinjewadi" in val_lower:
                return "Hinjawadi"
            elif "pune" in val_lower:
                return "Pune"
            return default

        user_loc_clean = normalize_key(user_profile.get("current_location", "JSPMCampus"), "JSPMCampus")
        query_loc = detected_context.get("location")
        if query_loc == "NearbyProximity" or not query_loc:
            target_location = user_loc_clean
        else:
            target_location = normalize_key(query_loc, user_loc_clean)

        target_diet = detected_context.get("dietary") or user_profile.get("dietary_preference", "PrefVegetarian")
        target_ambient = detected_context.get("ambient") or user_profile.get("ambient_preference", "PrefQuiet")
        target_budget = detected_context.get("budget") or user_profile.get("budget_preference", "PrefLowBudget")
        target_activity = detected_context.get("activity") or user_profile.get("current_activity", "ActStudy")

        norm_diet = normalize_key(target_diet, "PrefVegetarian")
        norm_ambient = normalize_key(target_ambient, "PrefQuiet")
        norm_budget = normalize_key(target_budget, "PrefLowBudget")
        norm_activity = normalize_key(target_activity, "ActStudy")

        # 3. Query all facilities using SPARQL-based extraction
        all_facilities = self.onto_mgr.sparql_search_facilities()

        user_explicit_activity = detected_context.get("activity")
        query_intent = detected_context.get("intent", "general_inquiry")

        # If user did not ask for a place recommendation (e.g. concept question, general inquiry):
        # DO NOT randomly score and return cafes or study facilities!
        if query_intent in ["concept_explanation", "general_inquiry"] and not user_explicit_activity:
            return inferred_triples, []

        for fac in all_facilities:
            score = 0.0
            reasons = []
            fac_id = fac["id"]

            # Explicit Activity Filter: If user specifically asked for an activity (e.g. gym, study, food),
            # facilities that do not cater to this activity should not be recommended.
            if user_explicit_activity:
                fac_activities = fac.get("activities", [])
                if norm_activity not in fac_activities:
                    continue  # Skip facility completely! E.g. gym query will not return a cafe or library.

            # Rule 1: Spatial Proximity & Transitive Location Containment
            fac_loc_uri = None
            for _, _, l in g.triples((CONTEXT[fac_id], CONTEXT.locatedIn, None)):
                fac_loc_uri = self.onto_mgr._clean_uri(l)
                break

            if fac_loc_uri:
                ancestors = get_all_ancestor_locations(fac_loc_uri)
                all_locs = [fac_loc_uri] + ancestors
                for anc in ancestors:
                    inferred_triples.append({
                        "subject": fac_id,
                        "predicate": "inferredLocatedIn",
                        "object": anc,
                        "rule": "Rule_Transitive_Spatial_Containment",
                        "is_inferred": True
                    })

                # Check proximity against target_location
                if target_location in all_locs:
                    score += 35.0
                    reasons.append(f"Located directly within {target_location}")
                elif (target_location in ["JSPMCampus", "Wagholi"]) and any(l in ["JSPMCampus", "Wagholi"] for l in all_locs):
                    score += 25.0
                    reasons.append(f"Located in immediate campus neighborhood ({fac_loc_uri})")

            # Rule 2: Dietary Constraint Satisfaction (applies when facility serves food)
            if "cuisines" in fac and fac["cuisines"]:
                if norm_diet in fac["cuisines"]:
                    score += 25.0
                    reasons.append(f"Serves requested dietary preference ({norm_diet})")
                    inferred_triples.append({
                        "subject": fac_id,
                        "predicate": "satisfiesDietaryConstraint",
                        "object": norm_diet,
                        "rule": "Rule_Dietary_Compatibility",
                        "is_inferred": True
                    })

            # Rule 3: Activity-Facility Alignment
            if "activities" in fac and fac["activities"]:
                if norm_activity in fac["activities"]:
                    score += 35.0
                    reasons.append(f"Specifically equipped and certified for {norm_activity}")
                    inferred_triples.append({
                        "subject": fac_id,
                        "predicate": "optimalForActivity",
                        "object": norm_activity,
                        "rule": "Rule_Activity_Suitability",
                        "is_inferred": True
                    })

            # Rule 4: Ambient Alignment
            if fac.get("ambient") == norm_ambient or ("Quiet" in str(fac.get("ambient")) and "Quiet" in norm_ambient):
                score += 15.0
                reasons.append(f"Matches desired ambient environment ({norm_ambient})")
                inferred_triples.append({
                    "subject": fac_id,
                    "predicate": "hasCompatibleAmbience",
                    "object": norm_ambient,
                    "rule": "Rule_Ambient_Alignment",
                    "is_inferred": True
                })

            # Rule 5: Budget Alignment
            if fac.get("cost") == norm_budget or ("Low" in str(fac.get("cost")) and "Low" in norm_budget):
                score += 15.0
                reasons.append("Affordable / Student-friendly budget")

            if score >= 45.0:
                inferred_triples.append({
                    "subject": fac_id,
                    "predicate": "contextuallyRecommended",
                    "object": "StudentUser",
                    "rule": "Rule_Composite_Context_Recommendation",
                    "is_inferred": True
                })
                fac_with_meta = dict(fac)
                fac_with_meta["context_score"] = score
                fac_with_meta["reasons"] = reasons
                
                # Deduplicate by facility ID keeping highest score
                existing = next((f for f in matched_facilities if f["id"] == fac_id), None)
                if existing:
                    if score > existing["context_score"]:
                        existing["context_score"] = score
                    existing["reasons"] = list(set(existing["reasons"] + reasons))
                else:
                    matched_facilities.append(fac_with_meta)

        matched_facilities.sort(key=lambda x: x["context_score"], reverse=True)
        return inferred_triples, matched_facilities
