from flask import Blueprint, jsonify
from database import get_user_favorite_ids
from auth_utils import get_current_user_id
from food_data import FOOD_DB, FOOD_BY_ID

foods_bp = Blueprint('foods', __name__)


@foods_bp.route('/api/foods', methods=['GET'])
def api_all_foods():
    user_id = get_current_user_id()
    fav_ids = get_user_favorite_ids(user_id) if user_id else []
    foods = []
    for f in FOOD_DB:
        food = dict(f)
        food["is_favorite"] = f["id"] in fav_ids
        foods.append(food)
    return jsonify({"foods": foods})
