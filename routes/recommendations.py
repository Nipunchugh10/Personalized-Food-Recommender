import json
from flask import Blueprint, request, jsonify
from database import get_db
from auth_utils import get_current_user_id, require_auth
from recommender import recommend_food

recommendations_bp = Blueprint('recommendations', __name__)


@recommendations_bp.route('/api/recommend', methods=['POST'])
@require_auth
def api_recommend():
    data = request.get_json() or {}
    mood = data.get('mood', 'happy')
    weather = data.get('weather', 'sunny')
    time_of_day = data.get('time', 'morning')
    diet = data.get('diet', 'any')
    user_id = get_current_user_id()

    foods = recommend_food(mood, weather, time_of_day, diet, user_id)

    rec_ids = [f["id"] for f in foods]
    conn = get_db()
    conn.execute(
        'INSERT INTO history (user_id, mood, weather, time_of_day, diet, recommended_ids) VALUES (?, ?, ?, ?, ?, ?)',
        (user_id, mood, weather, time_of_day, diet, json.dumps(rec_ids))
    )
    conn.commit()
    conn.close()

    return jsonify({"foods": foods})
