import json
from flask import Blueprint, jsonify
from database import get_db
from auth_utils import get_current_user_id, require_auth
from food_data import FOOD_BY_ID

history_bp = Blueprint('history', __name__)


@history_bp.route('/api/history', methods=['GET'])
@require_auth
def api_history():
    user_id = get_current_user_id()
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
        (user_id,)
    ).fetchall()
    conn.close()

    history = []
    for r in rows:
        food_ids = json.loads(r['recommended_ids']) if r['recommended_ids'] else []
        food_names = []
        for fid in food_ids:
            if fid in FOOD_BY_ID:
                food_names.append({
                    "id": fid,
                    "name": FOOD_BY_ID[fid]["name"],
                    "emoji": FOOD_BY_ID[fid]["emoji"]
                })
        history.append({
            "id": r['id'],
            "mood": r['mood'],
            "weather": r['weather'],
            "time": r['time_of_day'],
            "diet": r['diet'],
            "foods": food_names,
            "created_at": r['created_at']
        })

    return jsonify({"history": history})


@history_bp.route('/api/history', methods=['DELETE'])
@require_auth
def api_clear_history():
    user_id = get_current_user_id()
    conn = get_db()
    conn.execute('DELETE FROM history WHERE user_id = ?', (user_id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "cleared"})
