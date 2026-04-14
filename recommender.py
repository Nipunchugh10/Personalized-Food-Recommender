from food_data import FOOD_DB, FOOD_BY_ID
from database import get_user_profile, get_user_favorite_ids, get_recent_recommendation_ids


def recommend_food(mood, weather, time_of_day, diet, user_id):
    """
    Smart recommendation engine:
    - Base score from mood/weather/time match (0-3)
    - Bonus for foods in same category as favorites (+0.5)
    - Penalty for recently recommended foods (-1) for variety
    - Filters out foods with user's allergens
    - Respects spice preference from profile
    """
    fav_ids = get_user_favorite_ids(user_id)
    recent_ids = get_recent_recommendation_ids(user_id)
    profile = get_user_profile(user_id)

    user_allergies = set()
    if profile and profile.get('allergies'):
        user_allergies = {a.strip().lower() for a in profile['allergies'].split(',') if a.strip()}

    spice_pref = profile.get('spice_preference', 'any') if profile else 'any'

    fav_categories = set()
    for fid in fav_ids:
        if fid in FOOD_BY_ID:
            fav_categories.add(FOOD_BY_ID[fid]["category"])

    available = []
    for f in FOOD_DB:
        if diet != "any" and diet not in f.get("diet", []):
            continue

        food_allergens = {a.lower() for a in f.get("allergens", [])}
        if user_allergies & food_allergens:
            continue

        food = dict(f)

        score = 0.0
        if mood in f.get("mood", []):
            score += 1
        if weather in f.get("weather", []):
            score += 1
        if time_of_day in f.get("time", []):
            score += 1

        if f["category"] in fav_categories:
            score += 0.5

        if f["id"] in fav_ids:
            score += 0.3

        if spice_pref != 'any':
            spice_map = {'none': 0, 'mild': 1, 'medium': 2, 'hot': 3}
            user_spice = spice_map.get(spice_pref, 1)
            food_spice = spice_map.get(f.get('spice', 'mild'), 1)
            if abs(user_spice - food_spice) <= 1:
                score += 0.3
            elif abs(user_spice - food_spice) >= 2:
                score -= 0.3

        recent_count = recent_ids.count(f["id"])
        if recent_count > 0:
            score -= 0.4 * recent_count

        food["score"] = round(score, 1)
        food["is_favorite"] = f["id"] in fav_ids
        available.append(food)

    available.sort(key=lambda x: x["score"], reverse=True)
    return available[:5]
