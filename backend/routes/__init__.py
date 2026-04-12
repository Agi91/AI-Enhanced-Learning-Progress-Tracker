from flask import Blueprint

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
subjects_bp = Blueprint('subjects', __name__, url_prefix='/api/subjects')
topics_bp = Blueprint('topics', __name__, url_prefix='/api/topics')
resources_bp = Blueprint('resources', __name__, url_prefix='/api/resources')
materials_bp = Blueprint('materials', __name__, url_prefix='/api/materials')
quiz_bp = Blueprint('quiz', __name__, url_prefix='/api/quizzes')
ai_bp = Blueprint('ai', __name__, url_prefix='/api/ai')
dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')
gamification_bp = Blueprint('gamification', __name__, url_prefix='/api/gamification')
admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

# Import decorators from route files to register them with the blueprints above
from . import auth, subjects, topics, resources, materials, quiz, ai, dashboard, gamification, admin

def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(subjects_bp)
    app.register_blueprint(topics_bp)
    app.register_blueprint(resources_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(quiz_bp)
    app.register_blueprint(ai_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(gamification_bp)
    app.register_blueprint(admin_bp)
