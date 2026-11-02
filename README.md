# ContextAI – Intelligent Context-Aware AI Assistant
> **Final Year B.Tech Computer Science & Engineering Project**  
> **Topic:** *Ontology-Based Context Awareness Using Generative AI*  
> **Institution:** JSPM University, Pune | Department of Computer Science & Engineering

---

## 📌 Project Overview
**ContextAI** is a full-stack, neuro-symbolic AI assistant that eliminates the hallucinations and generic responses of traditional Large Language Models. By combining an **OWL 2 / RDF Knowledge Graph** and **OWL-RL deductive reasoning** with **Google Gemini Generative AI**, ContextAI grounds every response in verifiable contextual facts, explicit spatiotemporal relationships, and user preferences.

---

## 🌐 Full-Stack Web Application Modules

ContextAI features a responsive React frontend connected to the Python FastAPI backend:

| Page / Module | Functionality & Backend Connection |
| :--- | :--- |
| **Landing Page** | High-impact overview of the neuro-symbolic architecture, 4-stage context grounding pipeline, and CTA navigation. |
| **Dashboard** | Live system metrics (total RDF triples, OWL classes, registered facilities, derived entailments), active context card, and preset demonstration queries. |
| **AI Chatbot** | Dual-pane conversational workspace: chat interface on the left and live **React Flow** knowledge graph on the right highlighting active reasoning paths. |
| **Context Analysis Page** | Interactive analyzer to test any query and inspect spaCy entity extraction, detected semantic slots, and step-by-step OWL-RL deductions. |
| **Ontology Explorer** | Schema browser listing all 28 OWL classes and 21 object/data properties with subclass hierarchies, comments, domains, and ranges. |
| **Interactive Knowledge Graph** | Full-screen **React Flow** network diagram with custom entity nodes, relation filters, mini-map, and click-to-inspect drawers. |
| **Knowledge Retrieval (SPARQL)** | Direct SPARQL 1.1 runner executing live queries over the RDFLib triple store with dynamic tabular results. |
| **Ontology Management** | Assert new RDF triples dynamically, delete triples, and trigger on-demand W3C OWL 2 RL deductive closure. |
| **Chat History & Audit** | Review past chat sessions stored in SQLite with full explainability snapshots (inferred triples, latency, matched facilities). |

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons |
| **Knowledge Graph Canvas** | `@xyflow/react` (React Flow v12) |
| **Backend API** | Python 3.13, FastAPI, Uvicorn |
| **Ontology & Reasoning** | OWL 2, RDF, RDFLib 7.x, OWL-RL |
| **Natural Language Processing** | spaCy (`en_core_web_sm`) |
| **Generative AI** | Google Gemini API (`google-genai` / `google-generativeai`) |
| **Database** | SQLite, SQLAlchemy 2.0, Pydantic v2 |

---

## ⚡ Quick Start Guide

### Option 1: Single-Click Launcher
Double-click the created file in the project folder:
```
run_project.bat
```

### Option 2: Run in Separate Terminals

#### Terminal 1 (FastAPI Backend):
```powershell
cd "C:\Users\Admin\OneDrive\Desktop\mule project\backend"
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- API & Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

#### Terminal 2 (React Frontend):
```powershell
cd "C:\Users\Admin\OneDrive\Desktop\mule project\frontend"
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 🔑 Configuring Google Gemini API Key

Open `backend/.env` and paste your free key from [Google AI Studio](https://aistudio.google.com/):
```env
GEMINI_API_KEY=AIzaSy...your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```
*(If left blank, ContextAI automatically uses its internal grounded semantic synthesizer so you can demonstrate the complete pipeline offline).*

---

## 🎓 Academic Review Presentation Workflow

When presenting to evaluators and guides:
1. **Landing Page**: Introduce the problem of LLM hallucinations and how combining OWL 2 with Generative AI solves it.
2. **Dashboard**: Show live triple counts and the active user context profile (`StudentUser` in `JSPMCampus`).
3. **AI Chatbot**: Click a test query (e.g. *"Recommend a quiet place to study nearby with pure veg snacks"*). Show how the React Flow canvas lights up with the active reasoning path.
4. **Context Analysis Page**: Demonstrate how spaCy extracts entities and how OWL-RL derives 20+ transitive spatial and compatibility inferences.
5. **SPARQL Runner**: Execute preset queries to prove live semantic retrieval from RDFLib.
6. **Ontology Manager**: Show dynamic assertion of facts and trigger OWL-RL deductive reasoning.
7. **Chat History**: Open past sessions and show the SQLite audit snapshot verifying that every response was grounded in ontology facts.
