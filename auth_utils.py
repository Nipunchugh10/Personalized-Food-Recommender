import hashlib
from functools import wraps
from flask import session, jsonify


def hash_password(password):
    salt = 'foodhub_salt_2026'
    return hashlib.sha256(f"{salt}{password}".encode()).hexdigest()


def get_current_user_id():
    return session.get('user_id')


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not get_current_user_id():
            return jsonify({"error": "Authentication required"}), 401
        return f(*args, **kwargs)
    return decorated
