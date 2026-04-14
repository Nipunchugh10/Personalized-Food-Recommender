import requests
from flask import Blueprint, request, jsonify

search_bp = Blueprint('search', __name__)


@search_bp.route('/api/search', methods=['GET'])
def api_search_recipes():
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({"recipes": []})

    try:
        url = "https://www.themealdb.com/api/json/v1/1/search.php"
        resp = requests.get(url, params={"s": query}, headers={"User-Agent": "FoodHub/1.0"}, timeout=5)
        data = resp.json()
    except Exception:
        return jsonify({"recipes": [], "error": "Could not reach recipe API"})

    meals = data.get("meals") or []
    recipes = []
    for meal in meals[:8]:
        ingredients = []
        for i in range(1, 21):
            ing = meal.get(f"strIngredient{i}", "")
            measure = meal.get(f"strMeasure{i}", "")
            if ing and ing.strip():
                ingredients.append(f"{measure.strip()} {ing.strip()}".strip())

        recipes.append({
            "id": meal.get("idMeal"),
            "name": meal.get("strMeal", ""),
            "category": meal.get("strCategory", ""),
            "area": meal.get("strArea", ""),
            "instructions": meal.get("strInstructions", ""),
            "image": meal.get("strMealThumb", ""),
            "video": meal.get("strYoutube", ""),
            "ingredients": ingredients,
        })

    return jsonify({"recipes": recipes})
