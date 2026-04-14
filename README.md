# Food Hub — Personalized Food Recommender

A smart, personalized food recommendation web app built with **Flask** and vanilla **JavaScript**. It suggests meals based on your mood, weather, time of day, dietary preferences, and past behavior — and lets you explore real recipes from around the world.

---

## Features

- **Smart Recommendations** — scored by mood, weather, time, diet, allergy filters, favorites boost, and variety penalty
- **Recipe Explorer** — search 5,000+ real recipes via the [TheMealDB](https://www.themealdb.com/) API with full ingredients and instructions
- **Favorites** — save and revisit your favorite foods
- **History** — timeline of every meal you've been recommended
- **Food Personality Insights** — discover your eating patterns and food personality type
- **User Profiles** — customizable avatar, dietary preferences, and allergy list
- **Auth** — secure signup/login with hashed passwords and session management
- **Dark Glassmorphism UI** — animated gradient background with a modern glass-card design

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Python 3, Flask, SQLite             |
| Frontend   | Vanilla JS (modular), CSS3          |
| External   | TheMealDB API (free, no key needed) |
| Server     | Flask dev server / Gunicorn         |

---

## Project Structure

```
├── app.py                  # Entry point
├── config.py               # Secret key, DB path
├── database.py             # SQLite helpers
├── food_data.py            # Food database + personality map
├── auth_utils.py           # Password hashing, session helpers
├── recommender.py          # Scoring engine
├── requirements.txt
│
├── routes/
│   ├── auth.py             # /api/auth/*
│   ├── profile.py          # /api/profile
│   ├── recommendations.py  # /api/recommend
│   ├── favorites.py        # /api/favorites
│   ├── history.py          # /api/history
│   ├── insights.py         # /api/insights
│   ├── foods.py            # /api/foods
│   └── search.py           # /api/search (TheMealDB)
│
├── static/
│   ├── style.css           # Master CSS (imports modules)
│   ├── css/                # 13 modular CSS files
│   ├── js/                 # 11 modular JS files
│   └── app.js              # (deprecated stub)
│
└── template/
    ├── index.html          # App shell
    └── partials/           # 8 Jinja2 partial templates
```

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/Nipunchugh10/Personalized-Food-Recommender.git
cd Personalized-Food-Recommender
```

### 2. Create a virtual environment and install dependencies

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Run the app

```bash
python app.py
```

Open your browser at **http://127.0.0.1:5000**

---

## API Endpoints

| Method | Endpoint                    | Description                        |
|--------|-----------------------------|------------------------------------|
| POST   | `/api/auth/signup`          | Create account                     |
| POST   | `/api/auth/login`           | Login                              |
| POST   | `/api/auth/logout`          | Logout                             |
| GET    | `/api/auth/me`              | Current session user               |
| POST   | `/api/recommend`            | Get personalized recommendations   |
| GET    | `/api/foods`                | List all foods                     |
| GET    | `/api/favorites`            | Get user favorites                 |
| POST   | `/api/favorites/<id>`       | Toggle a favorite                  |
| GET    | `/api/history`              | Get recommendation history         |
| DELETE | `/api/history`              | Clear history                      |
| GET    | `/api/insights`             | Food personality + stats           |
| PUT    | `/api/profile`              | Update profile                     |
| PUT    | `/api/profile/password`     | Change password                    |
| GET    | `/api/search?q=<query>`     | Search recipes (TheMealDB)         |

---

## License

This project is licensed under the [MIT License](LICENSE).
