from typing import List, Dict, Any

class ContextIntegrator:
    @staticmethod
    def construct_grounded_prompt(
        user_query: str,
        user_profile: Dict[str, Any],
        extracted_entities: List[Dict[str, Any]],
        inferred_triples: List[Dict[str, Any]],
        matched_facilities: List[Dict[str, Any]]
    ) -> str:
        """
        Synthesizes a structured, highly grounded prompt for Google Gemini
        combining ontological facts, inferred rules, and user context.
        """
        profile_str = (
            f"- User Name: {user_profile.get('full_name', 'Student')}\n"
            f"- Current Location: {user_profile.get('current_location', 'Campus')}\n"
            f"- Dietary Preference: {user_profile.get('dietary_preference', 'Vegetarian')}\n"
            f"- Budget Preference: {user_profile.get('budget_preference', 'Budget-friendly')}\n"
            f"- Ambient Preference: {user_profile.get('ambient_preference', 'Quiet')}\n"
            f"- Active Intent/Activity: {user_profile.get('current_activity', 'Study')}"
        )

        inferred_facts_str = ""
        if inferred_triples:
            inferred_facts_str = "\n".join([
                f"- [Inference Rule: {t.get('rule', 'OWL-RL')}]: {t['subject']} -> {t['predicate']} -> {t['object']}"
                for t in inferred_triples[:10]
            ])
        else:
            inferred_facts_str = "- No additional deductive inferences derived."

        facilities_str = ""
        if matched_facilities:
            for fac in matched_facilities[:3]:
                cuisines = ", ".join(fac.get("cuisines", [])) or "N/A"
                acts = ", ".join(fac.get("activities", [])) or "N/A"
                reasons = " | ".join(fac.get("reasons", []))
                facilities_str += (
                    f"\n• Entity: {fac.get('name')} ({fac.get('id')})\n"
                    f"  Description: {fac.get('description')}\n"
                    f"  Location: {fac.get('location')} | Ambience: {fac.get('ambient')} | Budget: {fac.get('cost')}\n"
                    f"  Rating: {fac.get('rating')}/5.0 | Noise: {fac.get('noise')} | Free Wifi: {fac.get('wifi')}\n"
                    f"  Cuisines: {cuisines} | Suitable Activities: {acts}\n"
                    f"  Context Match Score: {fac.get('context_score', 0)}/100\n"
                    f"  Deduction Basis: {reasons}\n"
                )
        else:
            facilities_str = "No specific entities met the composite threshold."

        prompt = f"""You are **ContextAI**, an Intelligent Context-Aware AI Assistant powered by an OWL 2 Ontology and Semantic Reasoning Engine.

### SYSTEM CONTEXT & ONTOLOGICAL KNOWLEDGE BASE:
The user has submitted an inquiry. Our semantic reasoning engine (OWL-RL + RDFLib) has analyzed the query, extracted context, and deduced verified ontological facts.

#### 1. USER PROFILE CONTEXT:
{profile_str}

#### 2. DEDUCTIVE INFERENCES (OWL-RL Semantic Closure):
{inferred_facts_str}

#### 3. MATCHED & VERIFIED KNOWLEDGE GRAPH ENTITIES:
{facilities_str}

---
### USER INQUIRY:
"{user_query}"

---
### INSTRUCTIONS FOR YOUR RESPONSE:
1. If the user is asking for HELP, EXPLANATION, or CONCEPTUAL UNDERSTANDING (e.g. "What is ontology?", "How does this system work?", "How to use this app?"):
   - Clearly explain the core concepts in simple, easy-to-understand terms.
   - Break down how the OWL 2 ontology, context awareness, and semantic rules work together.
   - Explain how to use the app (voice mic, context changing, visualizer panel).
2. If the user is asking for a PLACE, FACILITY, or ACTIVITY RECOMMENDATION:
   - Provide a direct, personalized answer based strictly on the verified ontology facts above.
   - Explicitly explain WHY this recommendation fits their current context (e.g., location proximity in Pune/Wagholi, dietary compatibility, ambient noise requirements).
3. Maintain a warm, encouraging, and intelligent tone. Format your response cleanly using markdown (bullet points, bold text).
"""
        return prompt

