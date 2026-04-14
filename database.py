import sqlite3
import json
from config import DB_PATH


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            display_name TEXT NOT NULL,
            avatar_emoji TEXT DEFAULT '😊',
            default_diet TEXT DEFAULT 'any',
            allergies TEXT DEFAULT '',
            spice_preference TEXT DEFAULT 'any',
            calorie_goal INTEGER DEFAULT 2000,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            mood TEXT,
            weather TEXT,
            time_of_day TEXT,
            diet TEXT,
            recommended_ids TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            food_id INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, food_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    ''')
    conn.commit()
    conn.close()


def get_user_profile(user_id):
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    if user:
        return dict(user)
    return None


def get_user_favorite_ids(user_id):
    conn = get_db()
    rows = conn.execute('SELECT food_id FROM favorites WHERE user_id = ?', (user_id,)).fetchall()
    conn.close()
    return [r['food_id'] for r in rows]


def get_recent_recommendation_ids(user_id, limit=5):
    conn = get_db()
    rows = conn.execute(
        'SELECT recommended_ids FROM history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
        (user_id, limit)
    ).fetchall()
    conn.close()
    recent_ids = []
    for r in rows:
        try:
            recent_ids.extend(json.loads(r['recommended_ids']))
        except (json.JSONDecodeError, TypeError):
            pass
    return recent_ids
