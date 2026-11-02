import re
from typing import List, Dict, Any, Optional

class NLPProcessor:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(NLPProcessor, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self.nlp = None
        self._init_spacy()
        self._initialized = True

    def _init_spacy(self):
        try:
            import spacy
            try:
                self.nlp = spacy.load("en_core_web_sm")
                print("spaCy model 'en_core_web_sm' successfully loaded.")
            except Exception:
                # If model is not yet downloaded, create blank English pipeline
                self.nlp = spacy.blank("en")
                print("spaCy blank English pipeline initialized.")
        except Exception as e:
            print(f"spaCy init notice: {e}")

    def extract_context(self, text: str) -> Dict[str, Any]:
        """
        Extract entities, semantic slots, and domain context from raw user query.
        Combines statistical NER with domain ontology gazetteers.
        """
        entities = []
        detected_slots = {
            "intent": "general_inquiry",
            "location": None,
            "dietary": None,
            "ambient": None,
            "budget": None,
            "activity": None,
            "temporal": None
        }

        # 1. Standard spaCy entities if available
        if self.nlp:
            doc = self.nlp(text)
            for ent in doc.ents:
                entities.append({
                    "text": ent.text,
                    "label": ent.label_,
                    "category": "named_entity"
                })

        text_lower = text.lower()

        # 2. Domain Gazetteer Slot Matching
        # Help, Understanding & System Concepts Patterns
        if re.search(r"\b(help|explain|understanding|understand|what is|how does|how to use|who are you|guide|architecture|ontology|sparql|rdf|owl|context awareness|what can you do|about this project)\b", text_lower):
            detected_slots["intent"] = "concept_explanation"
            entities.append({"text": "concept help / explainer", "label": "INTENT", "category": "help"})

        # Dietary Patterns
        if re.search(r"\b(veg|vegetarian|pure veg|shakahari)\b", text_lower):
            detected_slots["dietary"] = "PrefVegetarian"
            entities.append({"text": "vegetarian", "label": "DIET", "category": "preference", "ontology_uri": "PrefVegetarian"})
        elif re.search(r"\b(vegan|plant[- ]based)\b", text_lower):
            detected_slots["dietary"] = "PrefVegan"
            entities.append({"text": "vegan", "label": "DIET", "category": "preference", "ontology_uri": "PrefVegan"})
        elif re.search(r"\b(non[- ]?veg|chicken|meat|egg)\b", text_lower):
            detected_slots["dietary"] = "PrefNonVeg"
            entities.append({"text": "non-vegetarian", "label": "DIET", "category": "preference", "ontology_uri": "PrefNonVeg"})

        # Ambient Patterns
        if re.search(r"\b(quiet|silent|peaceful|calm|no noise|distraction free|pin drop)\b", text_lower):
            detected_slots["ambient"] = "PrefQuiet"
            entities.append({"text": "quiet", "label": "AMBIENCE", "category": "preference", "ontology_uri": "PrefQuiet"})
        elif re.search(r"\b(lively|vibrant|social|buzzing|energetic)\b", text_lower):
            detected_slots["ambient"] = "PrefLively"
            entities.append({"text": "lively", "label": "AMBIENCE", "category": "preference", "ontology_uri": "PrefLively"})

        # Activity Patterns
        if re.search(r"\b(backpain|back pain|neck pain|pain|headache|fever|sick|doctor|hospital|clinic|medicine|medical|physiotherapy|health|hurt|injury|treatment|clinic)\b", text_lower):
            detected_slots["activity"] = "ActHealthcare"
            detected_slots["intent"] = "healthcare_inquiry"
            entities.append({"text": "healthcare / medical", "label": "HEALTH", "category": "health", "ontology_uri": "ActHealthcare"})
        elif re.search(r"\b(gym|gyms|fitness|workout|exercise|training|bodybuilding|crossfit|weights|sports complex)\b", text_lower):
            detected_slots["activity"] = "ActFitness"
            detected_slots["intent"] = "fitness_recommendation"
            entities.append({"text": "gym / fitness", "label": "ACTIVITY", "category": "activity", "ontology_uri": "ActFitness"})
        elif re.search(r"\b(study|studying|exam|revision|read|reading|library|notes)\b", text_lower):
            detected_slots["activity"] = "ActStudy"
            detected_slots["intent"] = "academic_recommendation"
            entities.append({"text": "study", "label": "ACTIVITY", "category": "activity", "ontology_uri": "ActStudy"})
        elif re.search(r"\b(code|coding|program|programming|project|debug|hackathon|developer)\b", text_lower):
            detected_slots["activity"] = "ActCoding"
            detected_slots["intent"] = "technical_workspace_recommendation"
            entities.append({"text": "coding", "label": "ACTIVITY", "category": "activity", "ontology_uri": "ActCoding"})
        elif re.search(r"\b(eat|food|dining|snack|lunch|dinner|breakfast|cafe|coffee|thali|dish)\b", text_lower):
            detected_slots["activity"] = "ActDining"
            detected_slots["intent"] = "dining_recommendation"
            entities.append({"text": "dining", "label": "ACTIVITY", "category": "activity", "ontology_uri": "ActDining"})
        elif re.search(r"\b(meet|meeting|discuss|discussion|group work|team)\b", text_lower):
            detected_slots["activity"] = "ActMeeting"
            detected_slots["intent"] = "collaborative_recommendation"
            entities.append({"text": "meeting", "label": "ACTIVITY", "category": "activity", "ontology_uri": "ActMeeting"})

        # Budget Patterns
        if re.search(r"\b(cheap|low cost|affordable|budget|inexpensive|pocket friendly|student price)\b", text_lower):
            detected_slots["budget"] = "PrefLowBudget"
            entities.append({"text": "low budget", "label": "BUDGET", "category": "budget", "ontology_uri": "PrefLowBudget"})
        elif re.search(r"\b(expensive|fine dining|premium|luxury)\b", text_lower):
            detected_slots["budget"] = "PrefHighBudget"
            entities.append({"text": "premium", "label": "BUDGET", "category": "budget", "ontology_uri": "PrefHighBudget"})

        # Location Patterns
        if re.search(r"\b(jspm|campus|college|university)\b", text_lower):
            detected_slots["location"] = "JSPMCampus"
            entities.append({"text": "JSPM Campus", "label": "LOCATION", "category": "location", "ontology_uri": "JSPMCampus"})
        elif re.search(r"\b(wagholi)\b", text_lower):
            detected_slots["location"] = "Wagholi"
            entities.append({"text": "Wagholi", "label": "LOCATION", "category": "location", "ontology_uri": "Wagholi"})
        elif re.search(r"\b(pune)\b", text_lower):
            detected_slots["location"] = "Pune"
            entities.append({"text": "Pune", "label": "LOCATION", "category": "location", "ontology_uri": "Pune"})
        elif re.search(r"\b(kothrud)\b", text_lower):
            detected_slots["location"] = "Kothrud"
            entities.append({"text": "Kothrud", "label": "LOCATION", "category": "location", "ontology_uri": "Kothrud"})
        elif re.search(r"\b(hinjawadi|hinjewadi)\b", text_lower):
            detected_slots["location"] = "Hinjawadi"
            entities.append({"text": "Hinjawadi", "label": "LOCATION", "category": "location", "ontology_uri": "Hinjawadi"})
        elif re.search(r"\b(nearby|near me|around here|closest|local)\b", text_lower):
            # Implicit proximity
            detected_slots["location"] = "NearbyProximity"
            entities.append({"text": "nearby", "label": "PROXIMITY", "category": "location"})

        return {
            "entities": entities,
            "slots": detected_slots,
            "raw_text": text
        }

