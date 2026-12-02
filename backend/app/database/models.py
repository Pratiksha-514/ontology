from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, default="StudentUser")
    full_name = Column(String(100), default="Pratiksha Mule")
    email = Column(String(100), default="pratiksha.mule@jspm.edu.in")
    password_hash = Column(String(255), nullable=True)
    university = Column(String(100), default="JSPM University Pune")
    department = Column(String(100), default="Computer Science & Engineering")
    specialization = Column(String(100), default="AI & Data Engineering")
    project_title = Column(String(200), default="Ontology-Based Context Awareness Using Generative AI")
    academic_year = Column(String(50), default="Final Year (B.Tech CSE)")
    student_id = Column(String(50), default="JSPM-2023-CSE-042")
    cgpa = Column(String(20), default="8.75 CGPA")
    commute_mode = Column(String(50), default="Two-Wheeler")
    device_type = Column(String(50), default="Laptop (Requires WiFi & Power)")
    residence_status = Column(String(100), default="Hostel Resident (Campus Block B)")
    study_style = Column(String(100), default="Silent Individual Carrel")
    health_notes = Column(String(100), default="Ergonomic Lumbar Seating")
    time_availability = Column(String(100), default="Free 2-Hour Slot Between Classes")
    current_location = Column(String(100), default="JSPMCampus")
    dietary_preference = Column(String(50), default="PrefVegetarian")
    budget_preference = Column(String(50), default="PrefLowBudget")
    ambient_preference = Column(String(50), default="PrefQuiet")
    current_activity = Column(String(50), default="ActStudy")
    created_at = Column(DateTime, default=datetime.utcnow)

    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(200), default="New Contextual Session")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"))
    sender = Column(String(20)) # "user" or "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    conversation = relationship("Conversation", back_populates="messages")
    context_snapshot = relationship("ContextSnapshot", back_populates="message", uselist=False, cascade="all, delete-orphan")

class ContextSnapshot(Base):
    __tablename__ = "context_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    message_id = Column(Integer, ForeignKey("messages.id"), unique=True)
    raw_query = Column(Text)
    extracted_entities = Column(Text) # JSON serialized
    inferred_triples = Column(Text)   # JSON serialized list of [s, p, o]
    sparql_results = Column(Text)     # JSON serialized
    execution_time_ms = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    message = relationship("Message", back_populates="context_snapshot")

