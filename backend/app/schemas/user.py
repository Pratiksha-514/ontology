from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str
    full_name: str
    email: Optional[str] = "pratiksha.mule@jspm.edu.in"
    university: Optional[str] = "JSPM University Pune"
    department: Optional[str] = "Computer Science & Engineering"
    specialization: Optional[str] = "AI & Data Engineering"
    project_title: Optional[str] = "Ontology-Based Context Awareness Using Generative AI"
    academic_year: Optional[str] = "Final Year (B.Tech CSE)"
    student_id: Optional[str] = "JSPM-2023-CSE-042"
    cgpa: Optional[str] = "8.75 CGPA"
    commute_mode: Optional[str] = "Two-Wheeler"
    device_type: Optional[str] = "Laptop (Requires WiFi & Power)"
    residence_status: Optional[str] = "Hostel Resident (Campus Block B)"
    study_style: Optional[str] = "Silent Individual Carrel"
    health_notes: Optional[str] = "Ergonomic Lumbar Seating"
    time_availability: Optional[str] = "Free 2-Hour Slot Between Classes"
    current_location: str
    dietary_preference: str
    budget_preference: str
    ambient_preference: str
    current_activity: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    university: Optional[str] = None
    department: Optional[str] = None
    specialization: Optional[str] = None
    project_title: Optional[str] = None
    academic_year: Optional[str] = None
    student_id: Optional[str] = None
    cgpa: Optional[str] = None
    commute_mode: Optional[str] = None
    device_type: Optional[str] = None
    residence_status: Optional[str] = None
    study_style: Optional[str] = None
    health_notes: Optional[str] = None
    time_availability: Optional[str] = None
    current_location: Optional[str] = None
    dietary_preference: Optional[str] = None
    budget_preference: Optional[str] = None
    ambient_preference: Optional[str] = None
    current_activity: Optional[str] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

