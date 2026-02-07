# backend/store.py
import json, os, threading
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "data", "db.json")
_lock = threading.Lock()

def _read():
    with open(DB_PATH, "r") as f:
        return json.load(f)

def _write(data):
    with open(DB_PATH, "w") as f:
        json.dump(data, f, indent=2)

def get_db():
    with _lock:
        return _read()

def save_db(data):
    with _lock:
        _write(data)

def now_iso():
    return datetime.utcnow().isoformat() + "Z"
