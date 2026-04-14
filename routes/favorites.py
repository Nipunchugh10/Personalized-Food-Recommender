from flask import Blueprint, jsonify, request
from database import get_db, get_user_favorite_ids
from auth_utils import get_current_user_id, require_auth
from food_data import FOOD_BY_ID

favorites_bp = Blueprint('favorites', __name__)


@favorites_bp.route('/api/favorites', methods=['GET'])
@require_auth
def api_get_favorites():
    user_id = get_current_user_id()
    fav_ids = get_user_favorite_ids(user_id)
    foods = []
    for fid in fav_ids:
        if fid in FOOD_BY_ID:
            food = dict(FOOD_BY_ID[fid])
            food["is_favorite"] = True
            foods.append(food)
    return jsonify({"favorites": foods})


@favorites_bp.route('/api/favorites/<int:food_id>', methods=['POST'])
@require_auth
def api_toggle_favorite(food_id):
    user_id = get_current_user_id()
    if food_id not in FOOD_BY_ID:
        return jsonify({"error": "Food not found"}), 404

    conn = get_db()
    existing = conn.execute(
        'SELECT id FROM favorites WHERE user_id = ? AND food_id = ?',
        (user_id, food_id)
    ).fetchone()

    if existing:
        conn.execute('DELETE FROM favorites WHERE user_id = ? AND food_id = ?', (user_id, food_id))
        conn.commit()
        conn.close()
        return jsonify({"action": "removed", "food_id": food_id})
    else:
        conn.execute(
            'INSERT INTO favorites (user_id, food_id) VALUES (?, ?)',
            (user_id, food_id)
        )
        conn.commit()
        conn.close()
        return jsonify({"action": "added", "food_id": food_id})
