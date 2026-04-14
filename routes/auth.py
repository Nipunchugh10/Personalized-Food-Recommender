from flask import Blueprint, request, jsonify, session
from database import get_db
from auth_utils import hash_password, get_current_user_id

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/api/auth/signup', methods=['POST'])
def api_signup():
    data = request.get_json() or {}
    username = data.get('username', '').strip().lower()
    password = data.get('password', '')
    display_name = data.get('display_name', '').strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400
    if len(username) < 3:
        return jsonify({"error": "Username must be at least 3 characters"}), 400
    if len(password) < 4:
        return jsonify({"error": "Password must be at least 4 characters"}), 400
    if not display_name:
        display_name = username.capitalize()

    conn = get_db()
    existing = conn.execute('SELECT id FROM users WHERE username = ?', (username,)).fetchone()
    if existing:
        conn.close()
        return jsonify({"error": "Username already taken"}), 409

    password_hash = hash_password(password)
    cursor = conn.execute(
        'INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)',
        (username, password_hash, display_name)
    )
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()

    session['user_id'] = user_id
    return jsonify({
        "message": "Account created!",
        "user": {"id": user_id, "username": username, "display_name": display_name, "avatar_emoji": "😊"}
    }), 201


@auth_bp.route('/api/auth/login', methods=['POST'])
def api_login():
    data = request.get_json() or {}
    username = data.get('username', '').strip().lower()
    password = data.get('password', '')

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
    conn.close()

    if not user or user['password_hash'] != hash_password(password):
        return jsonify({"error": "Invalid username or password"}), 401

    session['user_id'] = user['id']
    return jsonify({
        "message": f"Welcome back, {user['display_name']}!",
        "user": {
            "id": user['id'],
            "username": user['username'],
            "display_name": user['display_name'],
            "avatar_emoji": user['avatar_emoji'],
            "default_diet": user['default_diet'],
            "allergies": user['allergies'],
            "spice_preference": user['spice_preference'],
            "calorie_goal": user['calorie_goal'],
        }
    })


@auth_bp.route('/api/auth/logout', methods=['POST'])
def api_logout():
    session.clear()
    return jsonify({"message": "Logged out"})


@auth_bp.route('/api/auth/me', methods=['GET'])
def api_me():
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({"authenticated": False})

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()

    if not user:
        session.clear()
        return jsonify({"authenticated": False})

    return jsonify({
        "authenticated": True,
        "user": {
            "id": user['id'],
            "username": user['username'],
            "display_name": user['display_name'],
            "avatar_emoji": user['avatar_emoji'],
            "default_diet": user['default_diet'],
            "allergies": user['allergies'],
            "spice_preference": user['spice_preference'],
            "calorie_goal": user['calorie_goal'],
            "created_at": user['created_at'],
        }
    })
