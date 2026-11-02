import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "..", "contextai.db")
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("PRAGMA table_info(users)")
    cols = [r[1] for r in cur.fetchall()]
    new_cols = {
        "email": "TEXT DEFAULT 'pratiksha.mule@jspm.edu.in'",
        "specialization": "TEXT DEFAULT 'AI and Data Engineering'",
        "project_title": "TEXT DEFAULT 'Ontology-Based Context Awareness Using Generative AI'",
        "cgpa": "TEXT DEFAULT '8.75 CGPA'",
        "residence_status": "TEXT DEFAULT 'Hostel Resident (Campus Block B)'",
        "study_style": "TEXT DEFAULT 'Silent Individual Carrel'",
        "health_notes": "TEXT DEFAULT 'Ergonomic Lumbar Seating'",
        "time_availability": "TEXT DEFAULT 'Free 2-Hour Slot Between Classes'"
    }
    for col, ctype in new_cols.items():
        if col not in cols:
            cur.execute(f"ALTER TABLE users ADD COLUMN {col} {ctype}")
            print(f"Added column {col}")
    conn.commit()
    conn.close()
    print("All expanded user columns migrated successfully.")
else:
    print("Database not found.")
