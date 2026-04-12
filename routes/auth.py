from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db
from models.user import User
from . import auth_bp
from services.gamification_service import GamificationService

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    
    if not all([name, email, password]):
        return jsonify({"error": "Missing required fields"}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 400
        
    # Extra check as requested: "No API or UI should allow creating or promoting a user to admin."
    # We strictly enforce role = 'student'.
    hashed_password = generate_password_hash(password)
    user = User(
        name=name,
        email=email,
        password_hash=hashed_password,
        role='student',
        is_allowed=False # Student must wait for admin approval
    )
    
    db.session.add(user)
    db.session.commit()
    
    # Initialize gamification profile
    GamificationService.get_or_create_gamification(user.id)
    
    return jsonify({"message": "Registration successful. Please wait for admin approval."}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401
        
    if user.role == 'student' and not user.is_allowed:
        return jsonify({"error": "Your account is pending admin approval."}), 403
        
    access_token = create_access_token(identity=str(user.id))
    
    # Update streak daily on login (if student)
    if user.role == 'student':
        GamificationService.update_streak(user.id)
    
    return jsonify({
        "token": access_token,
        "user": user.to_dict()
    }), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    return jsonify({"user": user.to_dict()}), 200
