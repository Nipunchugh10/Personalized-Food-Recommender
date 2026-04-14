from flask import Blueprint, request, jsonify
from database import get_db
from auth_utils import get_current_user_id, require_auth, hash_password

profile_bp = Blueprint('profile', __name__)


@profile_bp.route('/api/profile', methods=['PUT'])
@require_auth
def api_update_profile():
    user_id = get_current_user_id()
    data = request.get_json() or {}

    allowed_fields = {
        'display_name': str,
        'avatar_emoji': str,
        'default_diet': str,
        'allergies': str,
        'spice_preference': str,
        'calorie_goal': int,
    }

    updates = []
    values = []
    for field, field_type in allowed_fields.items():
        if field in data:
            val = data[field]
            if field_type == int:
                try:
                    val = int(val)
                except (ValueError, TypeError):
                    continue
            else:
                val = str(val).strip()
            updates.append(f"{field} = ?")
            values.append(val)

    if not updates:
        return jsonify({"error": "No valid fields to update"}), 400

    values.append(user_id)
    conn = get_db()
    conn.execute(f'UPDATE users SET {", ".join(updates)} WHERE id = ?', values)
    conn.commit()

    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()

    return jsonify({
        "message": "Profile updated!",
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


@profile_bp.route('/api/profile/password', methods=['PUT'])
@require_auth
def api_change_password():
    user_id = get_current_user_id()
    data = request.get_json() or {}
    current = data.get('current_password', '')
    new_pass = data.get('new_password', '')

    if not current or not new_pass:
        return jsonify({"error": "Both current and new password are required"}), 400
    if len(new_pass) < 4:
        return jsonify({"error": "New password must be at least 4 characters"}), 400

    conn = get_db()
    user = conn.execute('SELECT password_hash FROM users WHERE id = ?', (user_id,)).fetchone()
    if user['password_hash'] != hash_password(current):
        conn.close()
        return jsonify({"error": "Current password is incorrect"}), 403

    conn.execute('UPDATE users SET password_hash = ? WHERE id = ?', (hash_password(new_pass), user_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Password changed successfully!"})
