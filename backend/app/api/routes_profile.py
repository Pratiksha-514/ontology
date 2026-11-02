from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel, Field
import json

from app.database.session import get_db
from app.database.models import User, Conversation, Message, ContextSnapshot
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter(prefix="/user", tags=["User Profile & Conversation History"])

class ConversationCreate(BaseModel):
    title: Optional[str] = Field("New Context Session", description="Title of the session")

@router.get("/profile", response_model=UserResponse)
async def get_profile(db: Session = Depends(get_db)):
    """Retrieves active user contextual profile."""
    user = db.query(User).first()
    if not user:
        user = User(
            username="StudentUser",
            full_name="Pratiksha Mule",
            email="pratiksha.mule@jspm.edu.in",
            university="JSPM University Pune",
            department="Computer Science & Engineering",
            specialization="AI & Data Engineering",
            project_title="Ontology-Based Context Awareness Using Generative AI",
            academic_year="Final Year (B.Tech CSE)",
            student_id="JSPM-2023-CSE-042",
            cgpa="8.75 CGPA",
            commute_mode="Two-Wheeler",
            device_type="Laptop (Requires WiFi & Power)",
            residence_status="Hostel Resident (Campus Block B)",
            study_style="Silent Individual Carrel",
            health_notes="Ergonomic Lumbar Seating",
            time_availability="Free 2-Hour Slot Between Classes",
            current_location="JSPMCampus",
            dietary_preference="PrefVegetarian",
            budget_preference="PrefLowBudget",
            ambient_preference="PrefQuiet",
            current_activity="ActStudy"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

@router.put("/profile", response_model=UserResponse)
async def update_profile(update_data: UserUpdate, db: Session = Depends(get_db)):
    """Updates active user contextual preferences."""
    user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")

    for field, val in update_data.model_dump(exclude_unset=True).items():
        if val is not None:
            setattr(user, field, val)

    db.commit()
    db.refresh(user)
    return user

# -------------------------------------------------------------
# Conversation & Chat History APIs
# -------------------------------------------------------------
@router.get("/conversations")
async def list_conversations(db: Session = Depends(get_db)):
    """Returns all past conversation sessions ordered by most recent."""
    convs = db.query(Conversation).order_by(Conversation.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "created_at": c.created_at.isoformat(),
            "message_count": len(c.messages),
            "latest_message": c.messages[-1].content[:60] + "..." if c.messages else "No messages"
        }
        for c in convs
    ]

@router.post("/conversations", status_code=status.HTTP_201_CREATED)
async def create_conversation(req: ConversationCreate, db: Session = Depends(get_db)):
    """Creates a new conversation session."""
    user = db.query(User).first()
    user_id = user.id if user else None
    conv = Conversation(user_id=user_id, title=req.title or "New Context Session")
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return {
        "id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at.isoformat()
    }

@router.get("/conversations/{conv_id}")
async def get_conversation_details(conv_id: int, db: Session = Depends(get_db)):
    """Returns conversation thread including all messages and explainability snapshots."""
    conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail=f"Conversation ID {conv_id} not found")

    message_list = []
    for m in conv.messages:
        snap_data = None
        if m.context_snapshot:
            snap = m.context_snapshot
            snap_data = {
                "raw_query": snap.raw_query,
                "execution_time_ms": snap.execution_time_ms,
                "extracted_entities": json.loads(snap.extracted_entities) if snap.extracted_entities else [],
                "inferred_triples": json.loads(snap.inferred_triples) if snap.inferred_triples else [],
                "matched_facilities": json.loads(snap.sparql_results) if snap.sparql_results else []
            }

        message_list.append({
            "id": m.id,
            "sender": m.sender,
            "content": m.content,
            "created_at": m.created_at.isoformat(),
            "context_snapshot": snap_data
        })

    return {
        "conversation_id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at.isoformat(),
        "messages": message_list
    }

@router.delete("/conversations/{conv_id}")
async def delete_conversation(conv_id: int, db: Session = Depends(get_db)):
    """Deletes a conversation session and all its associated messages and context audits."""
    conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail=f"Conversation ID {conv_id} not found")

    db.delete(conv)
    db.commit()
    return {
        "status": "success",
        "message": f"Conversation {conv_id} deleted successfully."
    }
