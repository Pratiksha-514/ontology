import time
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.database.models import User, Conversation, Message, ContextSnapshot
from app.schemas.chat import ChatRequest, ChatResponse, ContextMetadata, EntityTag, TripleItem
from app.core.nlp_processor import NLPProcessor
from app.core.ontology_manager import OntologyManager
from app.core.reasoning_engine import ReasoningEngine
from app.core.context_integrator import ContextIntegrator
from app.core.gemini_service import GeminiService

router = APIRouter(prefix="/chat", tags=["Chat"])

nlp_engine = NLPProcessor()
onto_manager = OntologyManager()
reasoning_engine = ReasoningEngine(onto_manager)
gemini_service = GeminiService()

@router.post("", response_model=ChatResponse)
async def process_chat(req: ChatRequest, db: Session = Depends(get_db)):
    start_time = time.time()

    # 1. Retrieve or setup User
    user = None
    if req.user_id:
        user = db.query(User).filter(User.id == req.user_id).first()
    if not user:
        user = db.query(User).first()
    if not user:
        user = User(username="StudentUser", full_name="Pratiksha Mule")
        db.add(user)
        db.commit()
        db.refresh(user)

    user_profile = {
        "username": user.username,
        "full_name": user.full_name,
        "email": getattr(user, "email", "pratiksha.mule@jspm.edu.in"),
        "university": getattr(user, "university", "JSPM University Pune"),
        "department": getattr(user, "department", "Computer Science & Engineering"),
        "specialization": getattr(user, "specialization", "AI & Data Engineering"),
        "project_title": getattr(user, "project_title", "Ontology-Based Context Awareness Using Generative AI"),
        "academic_year": getattr(user, "academic_year", "Final Year (B.Tech CSE)"),
        "student_id": getattr(user, "student_id", "JSPM-2023-CSE-042"),
        "cgpa": getattr(user, "cgpa", "8.75 CGPA"),
        "residence_status": getattr(user, "residence_status", "Hostel Resident (Campus Block B)"),
        "study_style": getattr(user, "study_style", "Silent Individual Carrel"),
        "health_notes": getattr(user, "health_notes", "Ergonomic Lumbar Seating"),
        "time_availability": getattr(user, "time_availability", "Free 2-Hour Slot Between Classes"),
        "commute_mode": getattr(user, "commute_mode", "Two-Wheeler"),
        "device_type": getattr(user, "device_type", "Laptop (Requires WiFi & Power)"),
        "current_location": user.current_location,
        "dietary_preference": user.dietary_preference,
        "budget_preference": user.budget_preference,
        "ambient_preference": user.ambient_preference,
        "current_activity": user.current_activity
    }

    # Apply any temporary dynamic context overrides from the request
    if req.override_context:
        for k, v in req.override_context.items():
            if v is not None:
                user_profile[k] = v

    # 2. Retrieve or create Conversation
    conv = None
    if req.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == req.conversation_id).first()
    if not conv:
        conv_title = req.message[:35] + ("..." if len(req.message) > 35 else "")
        conv = Conversation(user_id=user.id, title=conv_title)
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # Save user message
    user_msg = Message(conversation_id=conv.id, sender="user", content=req.message)
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # 3. NLP Context Extraction
    nlp_results = nlp_engine.extract_context(req.message)
    detected_slots = nlp_results["slots"]
    extracted_entities = nlp_results["entities"]

    # 4. Semantic Reasoning & Inference
    inferred_triples, matched_facilities = reasoning_engine.infer_contextual_recommendations(
        user_profile=user_profile,
        detected_context=detected_slots
    )

    # 5. Context Integration & Prompt Synthesis
    prompt = ContextIntegrator.construct_grounded_prompt(
        user_query=req.message,
        user_profile=user_profile,
        extracted_entities=extracted_entities,
        inferred_triples=inferred_triples,
        matched_facilities=matched_facilities
    )

    # 6. Generative AI Execution
    ai_reply = gemini_service.generate_response(
        prompt=prompt,
        user_query=req.message,
        matched_facilities=matched_facilities,
        user_profile=user_profile
    )

    # Save assistant message
    asst_msg = Message(conversation_id=conv.id, sender="assistant", content=ai_reply)
    db.add(asst_msg)
    db.commit()
    db.refresh(asst_msg)

    execution_duration = round((time.time() - start_time) * 1000, 2)

    # 7. Record Context Snapshot for Audit & Explainability
    snapshot = ContextSnapshot(
        message_id=asst_msg.id,
        raw_query=req.message,
        extracted_entities=json.dumps(extracted_entities),
        inferred_triples=json.dumps(inferred_triples),
        sparql_results=json.dumps(matched_facilities),
        execution_time_ms=execution_duration
    )
    db.add(snapshot)
    db.commit()

    # 8. Generate React Flow Graph highlighting active path
    active_node_ids = ["StudentUser"]
    for ent in extracted_entities:
        if ent.get("ontology_uri"):
            active_node_ids.append(ent["ontology_uri"])
    for fac in matched_facilities:
        active_node_ids.append(fac["id"])

    react_flow_graph = onto_manager.to_react_flow_data(
        active_node_ids=active_node_ids,
        inferred_triples=inferred_triples,
        intent=detected_slots.get("intent")
    )

    # Prepare response metadata
    meta = ContextMetadata(
        user_profile=user_profile,
        detected_intent=detected_slots.get("intent", "general_inquiry"),
        extracted_entities=[
            EntityTag(
                text=e["text"],
                label=e["label"],
                ontology_uri=e.get("ontology_uri"),
                category=e.get("category", "general")
            ) for e in extracted_entities
        ],
        inferred_triples=[
            TripleItem(
                subject=t["subject"],
                predicate=t["predicate"],
                object=t["object"],
                is_inferred=t.get("is_inferred", True)
            ) for t in inferred_triples
        ],
        matched_facilities=matched_facilities,
        execution_time_ms=execution_duration
    )

    return ChatResponse(
        conversation_id=conv.id,
        message_id=asst_msg.id,
        reply=ai_reply,
        context=meta,
        graph=react_flow_graph
    )

