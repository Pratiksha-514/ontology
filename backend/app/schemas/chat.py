from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ChatRequest(BaseModel):
    message: str = Field(..., description="Natural language user query")
    conversation_id: Optional[int] = Field(None, description="Existing conversation ID if continuing")
    user_id: Optional[int] = Field(None, description="User ID for contextual profile")
    override_context: Optional[Dict[str, Any]] = Field(None, description="Dynamic context overrides (location, intent, etc.)")

class EntityTag(BaseModel):
    text: str
    label: str
    ontology_uri: Optional[str] = None
    category: str # "location", "preference", "activity", "budget", "general"

class TripleItem(BaseModel):
    subject: str
    predicate: str
    object: str
    is_inferred: bool = False

class ContextMetadata(BaseModel):
    user_profile: Dict[str, Any]
    detected_intent: str
    extracted_entities: List[EntityTag]
    inferred_triples: List[TripleItem]
    matched_facilities: List[Dict[str, Any]]
    execution_time_ms: float

class ChatResponse(BaseModel):
    conversation_id: int
    message_id: int
    reply: str
    context: ContextMetadata
    graph: Dict[str, Any] # React Flow nodes & edges

