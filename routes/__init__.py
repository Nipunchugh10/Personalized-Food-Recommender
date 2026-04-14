from .auth import auth_bp
from .profile import profile_bp
from .recommendations import recommendations_bp
from .favorites import favorites_bp
from .history import history_bp
from .insights import insights_bp
from .search import search_bp
from .foods import foods_bp


def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(recommendations_bp)
    app.register_blueprint(favorites_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(insights_bp)
    app.register_blueprint(search_bp)
    app.register_blueprint(foods_bp)
