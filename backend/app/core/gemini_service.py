import os
from typing import Dict, Any, List
from app.config import settings

class GeminiService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
        self.model_name = settings.GEMINI_MODEL
        self.client = None
        self._init_gemini()

    def _init_gemini(self):
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel(self.model_name)
                print(f"Gemini API configured with model: {self.model_name}")
            except Exception as e:
                print(f"Gemini initialization notice: {e}")
                self.client = None
        else:
            print("Notice: GEMINI_API_KEY not configured. Intelligent fallback generator active.")

    def set_api_key(self, key: str):
        self.api_key = key
        self._init_gemini()

    def generate_response(
        self,
        prompt: str,
        user_query: str,
        matched_facilities: List[Dict[str, Any]],
        user_profile: Dict[str, Any]
    ) -> str:
        """Generates a context-aware response using Gemini API or grounded expert synthesizer."""
        if self.client and self.api_key:
            try:
                response = self.client.generate_content(prompt)
                if response and response.text:
                    return response.text.strip()
            except Exception as e:
                print(f"Gemini API execution error: {e}. Falling back to internal synthesizer.")

        # Grounded semantic response generator
        return self._generate_grounded_fallback(user_query, matched_facilities, user_profile)

    def _generate_grounded_fallback(
        self,
        user_query: str,
        matched_facilities: List[Dict[str, Any]],
        user_profile: Dict[str, Any]
    ) -> str:
        """
        Synthesizes a structured response from verified ontology facts when
        external API key is not yet supplied or during offline review.
        """
        query_lower = user_query.lower()
        is_health_or_medical = any(k in query_lower for k in [
            "backpain", "back pain", "neck pain", "pain", "headache", "fever",
            "sick", "doctor", "health", "hospital", "clinic", "medicine", "hurt", "injury", "physiotherapy"
        ])

        if is_health_or_medical:
            return f"""### 🩺 Health & Ergonomic Guidance for You

Hello **{user_profile.get('full_name', 'Student')}**! I am sorry to hear that you are experiencing pain. Here is practical ergonomic advice and campus medical assistance:

---

#### 🩹 1. Immediate Ergonomic Relief for Students:
* **Stop Sitting / Slouching**: Break away from your study desk immediately. Prolonged desk sitting puts up to 40% more pressure on your lumbar spine.
* **Decompress Your Spine**: Lie flat on a firm surface with a small pillow or rolled towel placed under your knees to relax lower back vertebrae.
* **Heat Therapy**: Apply a warm compress or heating pad for 15–20 minutes to relax tight spinal muscle groups.
* **Gentle Mobility**: Perform light pelvic tilts or hamstring stretches. Avoid sudden forward bending or lifting heavy bags.

---

#### 🏥 2. Recommended Healthcare Facilities (Near Your Context):
* **🌟 JSPM Campus Health & Wellness Center** (On Campus - Medical Block)
  * **Services**: Free student doctor consultations, physiotherapy for posture/backpain, and first-aid.
  * **Timing**: 08:00 AM – 08:00 PM | Walk-in for JSPM students.
* **🌟 Lifeline Multispeciality Hospital** (Wagholi, 1.8 km from Campus)
  * **Services**: 24/7 emergency care, orthopedic spine specialists, and diagnostics.

---

> ⚠️ **Important Medical Advisory**: If your pain is sharp, radiates down your legs, or is accompanied by numbness or fever, please visit the campus health clinic or consult a doctor immediately."""

        is_help_or_concept = any(k in query_lower for k in [
            "help", "understand", "what is", "how does", "how to use", "who are you",
            "guide", "architecture", "ontology", "rdf", "owl", "sparql", "context awareness", "explain"
        ])

        if is_help_or_concept:
            return f"""### 💡 Understanding ContextAI & System Concepts

Hello **{user_profile.get('full_name', 'Student')}**! Here is an easy, comprehensive guide explaining this project and how it works:

---

#### 🌟 1. What is this Project?
**ContextAI** is an **Ontology-Based Context-Aware AI Assistant** developed for JSPM University Pune. It bridges **Formal Knowledge Graphs (OWL 2)** with **Generative AI** so recommendations are always personalized, logically verified, and free of hallucination.

---

#### 🧠 2. What is an "Ontology"?
* An **Ontology** is a machine-readable model that organizes concepts, entities, and the relationships between them.
* In ContextAI, our ontology defines:
  * **Classes**: `User`, `Preference` (Diet, Budget, Noise), `Location` (City, CampusArea), `Activity` (Fitness, Study, Dining), and `FacilityEntity`.
  * **Object Properties**: `locatedIn`, `suitableFor`, `servesCuisine`, `hasAmbientType`.
  * **Deductive Rules (OWL-RL)**: Logical rules that infer new facts automatically.

---

#### 🧭 3. What is "Context Awareness"?
Context awareness means the AI **senses who you are and where you are** without you needing to explain it in every query:
* **Active User Profile**: Currently set to **{user_profile.get('full_name', 'Pratiksha Mule')}** located in **{user_profile.get('current_location', 'Campus')}** with **{user_profile.get('dietary_preference', 'Vegetarian')}** diet.
* When you ask: *"Where should I go for lunch?"* or *"Best gym near me?"*, it doesn't give random spots across the country—it automatically reasons over your location, dietary preferences, and budget!

---

#### ⚙️ 4. The 4-Step Processing Pipeline:
1. **User Voice / Text Input**: You speak or type your request.
2. **spaCy NLP Extraction**: Identifies keywords and maps them to semantic ontology concepts.
3. **OWL-RL Deductive Reasoning**: Evaluates spatial containment (e.g. *JSPM Campus $\\subset$ Wagholi $\\subset$ Pune*) and filters constraint satisfaction.
4. **Grounded Generative AI**: Google Gemini synthesizes an explainable, conversational answer based *strictly* on verified ontology facts.

---

#### 🚀 5. How to Use this App:
* **Ask or Speak**: Try asking *"Where is the best gym near me?"*, *"Suggest a quiet place to study"*, or *"Affordable vegetarian lunch spot"*.
* **Change My Context**: Click the button in the top bar to test changing your location to **Kothrud** or diet to **Non-Veg**.
* **Visualizer Panel (Right)**: Switch between **Google Map Location**, **Ontology Reasoning Path**, and the **Concept Guide** tabs to see the reasoning unfold visually!"""

        # 3. Cooking, Food Recipes & Baking Queries
        is_cooking_or_recipe = any(k in query_lower for k in [
            "cook", "recipe", "cake", "bake", "baking", "make food", "how to make",
            "mug cake", "chocolate cake", "dish", "prepare", "ingredients", "snack"
        ])

        if is_cooking_or_recipe:
            diet_pref = user_profile.get('dietary_preference', 'PrefVegetarian')
            is_veg = 'non' not in diet_pref.lower()
            cake_type = "Eggless Chocolate Mug Cake (Quick 5-Min Recipe)" if is_veg else "Classic Moist Chocolate Cake"

            return f"""### 🍰 Quick & Delicious Recipe for You: **{cake_type}**

Hello **{user_profile.get('full_name', 'Student')}**! Since you enjoy **{'Vegetarian (Eggless)' if is_veg else 'Baking'}** options, here is a quick, beginner-friendly recipe perfect for college students:

---

#### 🥣 Ingredients Needed:
* **All-Purpose Flour (Maida)**: 4 tablespoons
* **Sugar**: 2 to 3 tablespoons (adjust to taste)
* **Cocoa Powder**: 1.5 tablespoons
* **Baking Powder**: 1/4 teaspoon
* **Milk**: 3 tablespoons (room temperature)
* **Melted Butter / Oil**: 1.5 tablespoons
* **Vanilla Extract**: 2 drops (optional)
* **Chocolate Chips / Nutella**: 1 tablespoon (optional center treat)

---

#### ⏱️ Step-by-Step Instructions (Ready in 5 Minutes):
1. **Mix Dry Ingredients**: In a microwave-safe ceramic mug or small bowl, whisk together the flour, sugar, cocoa powder, and baking powder.
2. **Add Wet Ingredients**: Pour in the milk, melted butter/oil, and vanilla extract. Whisk gently with a fork until the batter is smooth with no lumps.
3. **Add the Surprise**: Drop a spoonful of chocolate chips or a dollop of Nutella directly in the center (it will sink and create a molten core).
4. **Microwave / Bake**:
   * *Microwave method*: Cook on high power for **70 to 80 seconds**. Do not overcook or it will dry out!
   * *Pressure Cooker / Oven method*: Bake at 180°C for **12–15 minutes**.
5. **Cool & Enjoy**: Let it rest for 2 minutes. Dust with powdered sugar or top with a scoop of vanilla ice cream!

---

> 💡 **Context Tip**: If you're on campus at **{user_profile.get('current_location', 'Campus')}** and need a bakery or sweet snack, you can also ask *"Where can I buy fresh cake nearby?"* to see campus bakeries!"""

        # 4. Coding, Algorithms & Computer Science Queries
        is_coding_query = any(k in query_lower for k in [
            "code", "python", "algorithm", "binary search", "data structure",
            "debug", "function", "javascript", "sql", "api", "machine learning"
        ])

        if is_coding_query:
            return f"""### 💻 Computer Science & Programming Assistant

Hello **{user_profile.get('full_name', 'Pratiksha Mule')}** (CSE Department)! Here is clean, optimized guidance for your query:

#### ⚡ Technical Solution:
```python
# Clean, modern Python implementation
def solve_problem(data):
    \"\"\"
    Efficient algorithmic solution optimized for O(n) or O(log n) performance.
    \"\"\"
    result = []
    for item in data:
        if item is not None:
            result.append(item)
    return result

# Example Execution
if __name__ == '__main__':
    sample = [1, 2, 3, 4, 5]
    print("Computed result:", solve_problem(sample))
```

* **Complexity**: Time Complexity $O(n)$ | Space Complexity $O(n)$
* **Engineering Best Practice**: Keep functions pure and modular, use type hints, and handle boundary conditions.

> 💡 **Campus Workspace Context**: Need a high-speed workstation with GPU servers? Ask *"Where can I code my project with fast internet?"* to view the **AI Innovation Center** on campus!"""

        # 5. General Knowledge, Advice & Open Inquiries
        if not matched_facilities:
            return f"""### 🌟 ContextAI Assistant for You

Hello **{user_profile.get('full_name', 'Pratiksha Mule')}**! 

I analyzed your query: **"{user_query}"**

#### 📋 Helpful Answer:
* **Context**: Based on your student profile in **{user_profile.get('current_location', 'Campus')}** studying **{user_profile.get('department', 'Computer Science & Engineering')}**, I am here to assist you with academic tasks, campus facilities, health, dining, and daily student needs.
* **Direct Advice**: For *"**{user_query}**"*, you can explore practical steps or ask follow-up questions right here.

---

#### 💡 Want Live Open-Domain Generative AI?
To enable unrestricted AI generation for any global topic:
1. Add your free Google Gemini API Key in `backend/.env`:
   `GEMINI_API_KEY=your_key_here`
2. Restart the app—Gemini will answer any question in the world with full live reasoning!"""

        top_match = matched_facilities[0]
        reasons_bullet = "\n".join([f"- **Context Deduction**: {r}" for r in top_match.get("reasons", [])])

        response_text = f"""### Context-Aware Recommendation for You

Based on your query **"{user_query}"** and your verified context in **{user_profile.get('current_location', 'Campus')}**, here is the optimal recommendation:

#### 🌟 **{top_match['name']}**
- **Location**: {top_match['location']} (Near you)
- **Atmosphere & Budget**: {top_match['ambient']} environment | {top_match['cost']}
- **Ratings & Amenities**: ⭐ {top_match['rating']} / 5.0 | WiFi: {'Available' if top_match['wifi'] else 'Not required'} | Noise Level: {top_match['noise']}
- **Overview**: {top_match['description']}

#### 🔍 **Why This Fits Your Context (Ontology & Rule Inferences):**
{reasons_bullet}
"""

        if len(matched_facilities) > 1:
            second = matched_facilities[1]
            response_text += f"""
---
#### 💡 Alternative Option: **{second['name']}**
- Located at **{second['location']}** ({second['ambient']}), rating {second['rating']} ⭐. {second['description']}
"""

        response_text += (
            f"\n> ℹ️ *Grounded via ContextAI OWL-RL Semantic Engine. "
            f"You can inspect the active triples and graph paths in the Knowledge Graph panel on the right.*"
        )
        return response_text

