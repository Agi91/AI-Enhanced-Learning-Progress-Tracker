from flask import Flask
from flask_cors import CORS
from config import Config
from models import db
from models.user import User
from routes import register_blueprints
from werkzeug.security import generate_password_hash
from flask_jwt_extended import JWTManager

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Init extensions
    CORS(app)
    db.init_app(app)
    jwt = JWTManager(app)
    
    # Register API blueprints
    register_blueprints(app)
    
    # Seed admin user
    with app.app_context():
        # Ensure DB is created
        db.create_all()
        
        # Check if admin already exists to prevent multiple admins
        admin_email = "admin@platform.com"
        admin = User.query.filter_by(email=admin_email).first()
        
        if not admin:
            # Check if ANY admin exists to enforce single admin rule
            any_admin = User.query.filter_by(role='admin').first()
            if not any_admin:
                admin_user = User(
                    name="Administrator",
                    email=admin_email,
                    password_hash=generate_password_hash("Admin@1234"),
                    role="admin",
                    is_allowed=True
                )
                db.session.add(admin_user)
                db.session.commit()
                print("Admin user seeded successfully.")
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
