from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.gamification_service import GamificationService
from . import gamification_bp
from utils.decorators import student_required

@gamification_bp.route('', methods=['GET'])
@student_required()
def get_gamification():
    user_id = get_jwt_identity()
    gamification = GamificationService.get_or_create_gamification(user_id)
    return jsonify(gamification.to_dict()), 200
