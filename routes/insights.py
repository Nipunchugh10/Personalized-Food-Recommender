import json
from collections import Counter
from flask import Blueprint, jsonify
from database import get_db
from auth_utils import get_current_user_id, require_auth
from food_data import FOOD_BY_ID, PERSONALITY_MAP

insights_bp = Blueprint('insights', __name__)


@insights_bp.route('/api/insights', methods=['GET'])
@require_auth
def api_insights():
    user_id = get_current_user_id()
    conn = get_db()
    rows = conn.execute(
        'SELECT * FROM history WHERE user_id = ? ORDER BY created_at DESC',
        (user_id,)
    ).fetchall()
    fav_rows = conn.execute(
        'SELECT food_id FROM favorites WHERE user_id = ?', (user_id,)
    ).fetchall()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()

    if not rows:
        return jsonify({
            "total_recommendations": 0,
            "total_favorites": len(fav_rows),
            "personality": {"title": "The Newcomer", "emoji": "🌟", "desc": "Get some recommendations to discover your food personality!"},
            "top_mood": None,
            "top_weather": None,
            "top_category": None,
            "top_foods": [],
            "avg_calories": 0,
            "member_since": user['created_at'] if user else None,
        })

    moods = [r['mood'] for r in rows]
    weathers = [r['weather'] for r in rows]

    all_food_ids = []
    for r in rows:
        try:
            all_food_ids.extend(json.loads(r['recommended_ids']))
        except (json.JSONDecodeError, TypeError):
            pass

    food_counter = Counter(all_food_ids)
    top_food_ids = [fid for fid, _ in food_counter.most_common(5)]
    top_foods = []
    for fid in top_food_ids:
        if fid in FOOD_BY_ID:
            top_foods.append({
                "name": FOOD_BY_ID[fid]["name"],
                "emoji": FOOD_BY_ID[fid]["emoji"],
                "count": food_counter[fid]
            })

    top_mood = Counter(moods).most_common(1)[0][0] if moods else "happy"
    top_categories = []
    for fid in all_food_ids:
        if fid in FOOD_BY_ID:
            top_categories.append(FOOD_BY_ID[fid]["category"])
    top_category = Counter(top_categories).most_common(1)[0][0] if top_categories else "comfort"

    personality = PERSONALITY_MAP.get(
        (top_category, top_mood),
        {"title": "The Eclectic Eater", "emoji": "🎭", "desc": "You have diverse taste! Your plate is a canvas of variety."}
    )

    cal_list = [FOOD_BY_ID[fid]["calories"] for fid in all_food_ids if fid in FOOD_BY_ID]
    avg_cal = round(sum(cal_list) / len(cal_list)) if cal_list else 0

    return jsonify({
        "total_recommendations": len(rows),
        "total_favorites": len(fav_rows),
        "personality": personality,
        "top_mood": Counter(moods).most_common(1)[0][0] if moods else None,
        "top_weather": Counter(weathers).most_common(1)[0][0] if weathers else None,
        "top_category": top_category,
        "top_foods": top_foods,
        "avg_calories": avg_cal,
        "member_since": user['created_at'] if user else None,
    })
