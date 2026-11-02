import os
from typing import List, Dict, Any, Tuple, Optional
from rdflib import Graph, Namespace, RDF, RDFS, OWL, URIRef, Literal, XSD
from rdflib.plugins.sparql import prepareQuery
from app.config import settings

CONTEXT = Namespace("http://contextai.org/ontology#")

FRIENDLY_NAMES = {
    "StudentUser": "You (Student)",
    "PrefVegetarian": "Vegetarian Diet",
    "PrefVegan": "Vegan Diet",
    "PrefNonVeg": "Non-Vegetarian",
    "PrefQuiet": "Quiet Environment",
    "PrefLively": "Lively Atmosphere",
    "PrefLowBudget": "Student Budget",
    "PrefMediumBudget": "Moderate Cost",
    "PrefHighBudget": "Premium Budget",
    "ActStudy": "Self Study",
    "ActCoding": "Coding & Projects",
    "ActDining": "Dining / Food",
    "ActMeeting": "Group Collaboration",
    "ActRelax": "Leisure & Break",
    "JSPMCampus": "JSPM Campus",
    "Wagholi": "Wagholi Area",
    "Pune": "Pune City",
    "Kothrud": "Kothrud Area",
    "Hinjawadi": "Hinjawadi IT Park",
    "GreenLeafCafe": "Green Leaf Eco Café",
    "CampusBistro": "Campus Bistro & Food Court",
    "CentralLibrary": "Central University Library",
    "InnovationLab": "AI Innovation Center",
    "TechHavenCoworking": "TechHaven Co-working Hub",
    "BawarchiSpices": "Bawarchi Pure Veg Dining",
    "CultFitWagholi": "Cult.fit Wagholi (Gym)",
    "JSPMSportsComplex": "JSPM Sports Complex & Gym",
    "GoldGymKothrud": "Gold's Gym Kothrud",
    "JSPMHealthCenter": "JSPM Health & Wellness Center",
    "LifelineHospitalWagholi": "Lifeline Hospital Wagholi",
    "ActFitness": "Gym & Fitness Training",
    "ActHealthcare": "Medical & Healthcare Support",
    "FitnessFacility": "Fitness Center & Gym",
    "MedicalFacility": "Medical Clinic & Hospital"
}

class OntologyManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(OntologyManager, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self.graph = Graph()
        self.namespace = CONTEXT
        self.load_ontology()
        self._initialized = True

    def load_ontology(self, file_path: str = None):
        path = file_path or settings.ONTOLOGY_PATH
        if not os.path.exists(path):
            alt_path = path.replace(".ttl", ".owl")
            if os.path.exists(alt_path):
                path = alt_path

        if os.path.exists(path):
            fmt = "turtle" if path.endswith(".ttl") else "xml"
            self.graph.parse(path, format=fmt)
            print(f"[OntologyManager] Loaded ontology from {path}: {len(self.graph)} triples.")
        else:
            print(f"[OntologyManager] Ontology file not found at {path}!")

    def get_graph(self) -> Graph:
        return self.graph

    def _clean_uri(self, uri) -> str:
        s = str(uri)
        if "#" in s:
            return s.split("#")[-1]
        elif "/" in s:
            return s.split("/")[-1]
        return s

    def _resolve_term(self, term_str: str):
        if term_str.startswith("http://") or term_str.startswith("https://"):
            return URIRef(term_str)
        if ":" in term_str:
            prefix, local = term_str.split(":", 1)
            if prefix == "rdf": return RDF[local]
            elif prefix == "rdfs": return RDFS[local]
            elif prefix == "owl": return OWL[local]
            elif prefix == "": return CONTEXT[local]
        return CONTEXT[term_str]

    def get_all_triples(self, limit: int = 500, offset: int = 0, search: str = None) -> List[Dict[str, Any]]:
        triples = []
        for s, p, o in self.graph:
            s_clean = self._clean_uri(s)
            p_clean = self._clean_uri(p)
            o_clean = self._clean_uri(o) if isinstance(o, URIRef) else str(o)

            if search:
                s_low = search.lower()
                if (s_low not in s_clean.lower() and
                    s_low not in p_clean.lower() and
                    s_low not in o_clean.lower()):
                    continue

            triples.append({
                "subject": s_clean,
                "predicate": p_clean,
                "object": o_clean,
                "raw_subject": str(s),
                "raw_predicate": str(p),
                "raw_object": str(o),
                "is_literal": isinstance(o, Literal),
                "is_inferred": False
            })

        triples.sort(key=lambda x: (x["subject"], x["predicate"]))
        return triples[offset:offset + limit]

    def add_triple(self, subject: str, predicate: str, obj: str, is_literal: bool = False, datatype: str = None) -> bool:
        try:
            s_ref = self._resolve_term(subject)
            p_ref = self._resolve_term(predicate)
            o_ref = Literal(obj) if is_literal else self._resolve_term(obj)
            self.graph.add((s_ref, p_ref, o_ref))
            return True
        except Exception as e:
            print(f"[OntologyManager] Error adding triple: {e}")
            return False

    def remove_triple(self, subject: str, predicate: str, obj: str) -> bool:
        try:
            s_ref = self._resolve_term(subject) if subject != "*" else None
            p_ref = self._resolve_term(predicate) if predicate != "*" else None
            o_ref = self._resolve_term(obj) if obj != "*" else None
            self.graph.remove((s_ref, p_ref, o_ref))
            return True
        except Exception as e:
            print(f"[OntologyManager] Error removing triple: {e}")
            return False

    def get_ontology_classes(self) -> List[Dict[str, Any]]:
        query = """
        PREFIX owl: <http://www.w3.org/2002/07/owl#>
        PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
        SELECT DISTINCT ?cls ?label ?comment ?parent WHERE {
            ?cls a ?type .
            FILTER(?type IN (owl:Class, rdfs:Class))
            OPTIONAL { ?cls rdfs:label ?label . }
            OPTIONAL { ?cls rdfs:comment ?comment . }
            OPTIONAL { ?cls rdfs:subClassOf ?parent . }
        }
        """
        classes = []
        for row in self.graph.query(query):
            classes.append({
                "uri": str(row.cls),
                "name": self._clean_uri(row.cls),
                "label": str(row.label) if row.label else self._clean_uri(row.cls),
                "comment": str(row.comment) if row.comment else "",
                "parent": self._clean_uri(row.parent) if row.parent else None
            })
        classes.sort(key=lambda x: x["name"])
        return classes

    def get_ontology_properties(self) -> List[Dict[str, Any]]:
        query = """
        PREFIX owl: <http://www.w3.org/2002/07/owl#>
        PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
        SELECT DISTINCT ?prop ?type ?domain ?range ?label WHERE {
            ?prop a ?type .
            FILTER(?type IN (owl:ObjectProperty, owl:DatatypeProperty, owl:TransitiveProperty))
            OPTIONAL { ?prop rdfs:label ?label . }
            OPTIONAL { ?prop rdfs:domain ?domain . }
            OPTIONAL { ?prop rdfs:range ?range . }
        }
        """
        properties = []
        for row in self.graph.query(query):
            properties.append({
                "uri": str(row.prop),
                "name": self._clean_uri(row.prop),
                "type": self._clean_uri(row.type),
                "label": str(row.label) if row.label else self._clean_uri(row.prop),
                "domain": self._clean_uri(row.domain) if row.domain else None,
                "range": self._clean_uri(row.range) if row.range else None
            })
        properties.sort(key=lambda x: x["name"])
        return properties

    def execute_arbitrary_sparql(self, query_string: str) -> Dict[str, Any]:
        try:
            results = self.graph.query(query_string)
            bindings = []
            for row in results:
                row_dict = {}
                for var in results.vars:
                    val = getattr(row, str(var))
                    row_dict[str(var)] = self._clean_uri(val) if isinstance(val, URIRef) else str(val) if val is not None else None
                bindings.append(row_dict)

            return {
                "success": True,
                "vars": [str(v) for v in results.vars],
                "results": bindings,
                "count": len(bindings)
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "vars": [],
                "results": [],
                "count": 0
            }

    def sparql_search_facilities(
        self,
        location: Optional[str] = None,
        diet: Optional[str] = None,
        ambient: Optional[str] = None,
        activity: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        query = """
        PREFIX : <http://contextai.org/ontology#>
        PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
        SELECT DISTINCT ?facility ?name ?desc ?locName ?ambName ?costName ?rating ?noise ?wifi WHERE {
            ?facility a ?type .
            ?type rdfs:subClassOf* :FacilityEntity .
            ?facility :hasName ?name .
            OPTIONAL { ?facility :hasDescription ?desc . }
            OPTIONAL { ?facility :locatedIn ?loc . ?loc :hasName ?locName . }
            OPTIONAL { ?facility :hasAmbientType ?amb . ?amb :hasName ?ambName . }
            OPTIONAL { ?facility :hasCostLevel ?cost . ?cost :hasName ?costName . }
            OPTIONAL { ?facility :rating ?rating . }
            OPTIONAL { ?facility :hasNoiseLevel ?noise . }
            OPTIONAL { ?facility :hasWifi ?wifi . }
        }
        """
        facilities = []
        for row in self.graph.query(query):
            fac_id = self._clean_uri(row.facility)
            cuisines = [self._clean_uri(c) for _, _, c in self.graph.triples((row.facility, CONTEXT.servesCuisine, None))]
            activities = [self._clean_uri(a) for _, _, a in self.graph.triples((row.facility, CONTEXT.suitableFor, None))]

            facilities.append({
                "id": fac_id,
                "name": str(row.name),
                "description": str(row.desc) if row.desc else "",
                "location": str(row.locName) if row.locName else "",
                "ambient": str(row.ambName) if row.ambName else "",
                "cost": str(row.costName) if row.costName else "",
                "rating": float(row.rating) if row.rating else 4.0,
                "noise": str(row.noise) if row.noise else "Normal",
                "wifi": bool(row.wifi) if row.wifi is not None else True,
                "cuisines": cuisines,
                "activities": activities
            })
        return facilities

    def query_facilities(self) -> List[Dict[str, Any]]:
        return self.sparql_search_facilities()

    def get_user_profile(self, username: str = "StudentUser") -> Dict[str, Any]:
        user_uri = CONTEXT[username]
        query = f"""
        PREFIX : <http://contextai.org/ontology#>
        SELECT ?name ?loc ?diet ?budget ?ambient ?act WHERE {{
            <{user_uri}> :hasName ?name .
            OPTIONAL {{ <{user_uri}> :currentLocation ?locObj . ?locObj :hasName ?loc . }}
            OPTIONAL {{ <{user_uri}> :hasDietaryPreference ?dietObj . ?dietObj :hasName ?diet . }}
            OPTIONAL {{ <{user_uri}> :hasBudgetPreference ?budgetObj . ?budgetObj :hasName ?budget . }}
            OPTIONAL {{ <{user_uri}> :hasAmbientPreference ?ambientObj . ?ambientObj :hasName ?ambient . }}
            OPTIONAL {{ <{user_uri}> :currentlyEngagedIn ?actObj . ?actObj :hasName ?act . }}
        }}
        """
        results = self.graph.query(query)
        profile = {
            "username": username,
            "full_name": "Pratiksha Mule",
            "current_location": "JSPM University Campus",
            "dietary_preference": "Vegetarian",
            "budget_preference": "Low Budget / Affordable",
            "ambient_preference": "Quiet and Silent",
            "current_activity": "Self Study / Research"
        }
        for row in results:
            if row.name: profile["full_name"] = str(row.name)
            if row.loc: profile["current_location"] = str(row.loc)
            if row.diet: profile["dietary_preference"] = str(row.diet)
            if row.budget: profile["budget_preference"] = str(row.budget)
            if row.ambient: profile["ambient_preference"] = str(row.ambient)
            if row.act: profile["current_activity"] = str(row.act)
            break
        return profile

    # -----------------------------------------------------------------
    # SIMPLIFIED, CRYSTAL-CLEAR REACT FLOW GRAPH GENERATOR
    # -----------------------------------------------------------------
    def to_react_flow_data(self, active_node_ids: List[str] = None, inferred_triples: List[Dict] = None, intent: str = None) -> Dict[str, Any]:
        """
        Builds a clean, simple, and beautifully organized flowchart
        that shows the exact context reasoning pathway:
        [Student User] ──> [Context Constraints] ──> [Recommended Place] ──> [Location]
        """
        nodes = []
        edges = []
        active_ids = set(active_node_ids or ["StudentUser", "PrefVegetarian", "PrefQuiet", "JSPMCampus", "GreenLeafCafe"])

        # Determine top recommended facility dynamically from active_ids or matched facilities
        KNOWN_FACILITIES = [
            "JSPMHealthCenter", "LifelineHospitalWagholi",
            "CultFitWagholi", "JSPMSportsComplex", "GoldGymKothrud",
            "GreenLeafCafe", "CentralLibrary", "InnovationLab",
            "CampusBistro", "BawarchiSpices", "TechHavenCoworking"
        ]
        target_facility = None
        for aid in active_ids:
            if aid in KNOWN_FACILITIES:
                target_facility = aid
                break

        # CASE 1: A PHYSICAL FACILITY WAS RECOMMENDED (Gym, Library, Clinic, Cafe, etc.)
        if target_facility:
            # Dynamically determine facility location
            fac_loc = "Wagholi"
            for _, _, loc in self.graph.triples((CONTEXT[target_facility], CONTEXT.locatedIn, None)):
                clean_loc = self._clean_uri(loc)
                if clean_loc:
                    fac_loc = clean_loc
                    break

            # 1. User Node
            nodes.append({
                "id": "StudentUser",
                "type": "custom",
                "position": {"x": 50, "y": 200},
                "data": {
                    "label": "Pratiksha Mule",
                    "sublabel": "Active Student",
                    "type": "User",
                    "isActive": True
                }
            })

            # 2. Context Constraint Nodes dynamically selected
            context_items = []
            if "ActHealthcare" in active_ids or target_facility in ["JSPMHealthCenter", "LifelineHospitalWagholi"]:
                context_items.append({"id": "ActHealthcare", "label": "Medical & Health Care", "type": "Activity", "y": 100})
                context_items.append({"id": "PrefQuiet", "label": "Clinical / Quiet Care", "type": "Preference", "y": 200})
            elif "ActFitness" in active_ids or target_facility in ["CultFitWagholi", "JSPMSportsComplex", "GoldGymKothrud"]:
                context_items.append({"id": "ActFitness", "label": "Fitness & Gym Workout", "type": "Activity", "y": 100})
                context_items.append({"id": "PrefLively", "label": "Active / Energy Zone", "type": "Preference", "y": 200})
            elif "ActCoding" in active_ids or target_facility in ["InnovationLab", "TechHavenCoworking"]:
                context_items.append({"id": "ActCoding", "label": "Coding & Tech Workspace", "type": "Activity", "y": 100})
                context_items.append({"id": "PrefQuiet", "label": "Quiet Environment", "type": "Preference", "y": 200})
            elif "ActDining" in active_ids or target_facility in ["GreenLeafCafe", "CampusBistro", "BawarchiSpices"]:
                diet_lbl = "Pure Vegetarian" if "PrefVegetarian" in active_ids else "Dining / Cuisine"
                context_items.append({"id": "ActDining", "label": diet_lbl, "type": "Preference", "y": 100})
                context_items.append({"id": "PrefQuiet" if target_facility == "GreenLeafCafe" else "PrefLively", "label": "Healthy Dining", "type": "Preference", "y": 200})
            else:
                context_items.append({"id": "ActStudy", "label": "Self Study & Research", "type": "Activity", "y": 100})
                context_items.append({"id": "PrefQuiet", "label": "Quiet Study Zone", "type": "Preference", "y": 200})

            loc_friendly = FRIENDLY_NAMES.get(fac_loc, fac_loc)
            context_items.append({"id": fac_loc, "label": f"Near {loc_friendly}", "type": "Location", "y": 300})

            for item in context_items:
                nodes.append({
                    "id": item["id"],
                    "type": "custom",
                    "position": {"x": 320, "y": item["y"]},
                    "data": {
                        "label": item["label"],
                        "sublabel": item["type"],
                        "type": item["type"],
                        "isActive": True
                    }
                })
                edges.append({
                    "id": f"e-user-{item['id']}",
                    "source": "StudentUser",
                    "target": item["id"],
                    "label": "has context",
                    "animated": True,
                    "style": {"stroke": "#6366f1", "strokeWidth": 2}
                })

            # 3. Recommended Facility Node (Target)
            fac_friendly_name = FRIENDLY_NAMES.get(target_facility, target_facility)
            nodes.append({
                "id": target_facility,
                "type": "custom",
                "position": {"x": 640, "y": 200},
                "data": {
                    "label": fac_friendly_name,
                    "sublabel": "Recommended Place",
                    "type": "Facility",
                    "isActive": True
                }
            })

            # Connect Context Items -> Facility (Proving semantic constraint satisfaction)
            for item in context_items:
                edges.append({
                    "id": f"e-{item['id']}-{target_facility}",
                    "source": item["id"],
                    "target": target_facility,
                    "label": "satisfies",
                    "animated": True,
                    "style": {"stroke": "#10b981", "strokeWidth": 2.5}
                })

            # 4. Location Nodes (Facility -> Area -> Pune City)
            nodes.append({
                "id": fac_loc,
                "type": "custom",
                "position": {"x": 960, "y": 150},
                "data": {
                    "label": FRIENDLY_NAMES.get(fac_loc, fac_loc),
                    "sublabel": "Campus Area",
                    "type": "Location",
                    "isActive": True
                }
            })
            nodes.append({
                "id": "Pune",
                "type": "custom",
                "position": {"x": 960, "y": 260},
                "data": {
                    "label": "Pune City",
                    "sublabel": "Parent City",
                    "type": "Location",
                    "isActive": False
                }
            })

            # Edges for Location
            edges.append({
                "id": f"e-{target_facility}-{fac_loc}",
                "source": target_facility,
                "target": fac_loc,
                "label": "located in",
                "animated": True,
                "style": {"stroke": "#3b82f6", "strokeWidth": 2}
            })
            edges.append({
                "id": f"e-{fac_loc}-Pune",
                "source": fac_loc,
                "target": "Pune",
                "label": "part of",
                "animated": False,
                "style": {"stroke": "#94a3b8", "strokeWidth": 1.5}
            })

            return {
                "nodes": nodes,
                "edges": edges,
                "stats": {
                    "total_nodes": len(nodes),
                    "total_edges": len(edges),
                    "active_facility": target_facility,
                    "intent": intent
                }
            }

        # CASE 2: NON-FACILITY QUERY (Recipe, Coding, Conceptual Help, Advice)
        # Build Context-to-Generative-AI Reasoning Pathway
        nodes.append({
            "id": "StudentUser",
            "type": "custom",
            "position": {"x": 50, "y": 200},
            "data": {
                "label": "Pratiksha Mule",
                "sublabel": "Active Student",
                "type": "User",
                "isActive": True
            }
        })

        diet_lbl = "Non-Vegetarian" if "PrefNonVeg" in active_ids else "Vegetarian Diet"
        context_nodes = [
            {"id": "ContextDiet", "label": diet_lbl, "type": "Preference", "y": 130},
            {"id": "ContextDept", "label": "B.Tech CSE Student", "type": "Preference", "y": 270}
        ]
        for cn in context_nodes:
            nodes.append({
                "id": cn["id"],
                "type": "custom",
                "position": {"x": 340, "y": cn["y"]},
                "data": {"label": cn["label"], "sublabel": "Context Constraint", "type": cn["type"], "isActive": True}
            })
            edges.append({
                "id": f"e-user-{cn['id']}",
                "source": "StudentUser",
                "target": cn["id"],
                "label": "has context",
                "animated": True,
                "style": {"stroke": "#6366f1", "strokeWidth": 2}
            })

        nodes.append({
            "id": "ContextAIEngine",
            "type": "custom",
            "position": {"x": 650, "y": 200},
            "data": {
                "label": "ContextAI Engine",
                "sublabel": "Generative Reasoning",
                "type": "Facility",
                "isActive": True
            }
        })
        for cn in context_nodes:
            edges.append({
                "id": f"e-{cn['id']}-engine",
                "source": cn["id"],
                "target": "ContextAIEngine",
                "label": "contextualizes",
                "animated": True,
                "style": {"stroke": "#10b981", "strokeWidth": 2.5}
            })

        nodes.append({
            "id": "PersonalizedOutput",
            "type": "custom",
            "position": {"x": 960, "y": 200},
            "data": {
                "label": "Personalized Answer",
                "sublabel": "Recipe / Code Output",
                "type": "Location",
                "isActive": True
            }
        })
        edges.append({
            "id": "e-engine-output",
            "source": "ContextAIEngine",
            "target": "PersonalizedOutput",
            "label": "synthesizes",
            "animated": True,
            "style": {"stroke": "#3b82f6", "strokeWidth": 2}
        })

        return {
            "nodes": nodes,
            "edges": edges,
            "stats": {
                "total_nodes": len(nodes),
                "total_edges": len(edges),
                "active_facility": None,
                "intent": intent
            }
        }
