from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.database.models import Base, User

engine = create_engine(
    settings.DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    # Ensure password_hash column exists on existing SQLite databases
    with engine.connect() as conn:
        cols = [row[1] for row in conn.execute(text("PRAGMA table_info(users)")).fetchall()]
        if "password_hash" not in cols:
            conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)"))
            conn.commit()
    # Seed default user if not exists
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "StudentUser").first()
        if not user:
            default_user = User(
                username="StudentUser",
                full_name="Pratiksha Mule",
                current_location="JSPMCampus",
                dietary_preference="PrefVegetarian",
                budget_preference="PrefLowBudget",
                ambient_preference="PrefQuiet",
                current_activity="ActStudy"
            )
            db.add(default_user)
            db.commit()
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

