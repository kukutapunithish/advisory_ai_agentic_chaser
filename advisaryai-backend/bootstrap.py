# backend/bootstrap.py
import os, json

BASE = os.path.dirname(__file__)
SEED_PATH = os.path.join(BASE, "data", "seed.json")
DB_PATH = os.path.join(BASE, "data", "db.json")

def ensure_db():
    # if not os.path.exists(DB_PATH):
    with open(SEED_PATH, "r") as f:
        seed = json.load(f)
    with open(DB_PATH, "w") as f:
        json.dump(seed, f, indent=2)
 