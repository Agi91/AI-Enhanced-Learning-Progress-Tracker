from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.subject import Subject
from models.topic import Topic
from models.quiz import QuizAttempt
from services.gamification_service import GamificationService
from . import dashboard_bp
from utils.decorators import student_required

@dashboard_bp.route('', methods=['GET'])
@student_required()
def get_dashboard():
    user_id = get_jwt_identity()
    
    # Calc stats
    total_subjects = Subject.query.filter_by(user_id=user_id).count()
    
    topics = Topic.query.join(Subject).filter(Subject.user_id == user_id).all()
    total_topics = len(topics)
    completed_topics = sum(1 for t in topics if t.is_completed)
    
    attempts = QuizAttempt.query.filter_by(student_id=user_id).all()
    total_attempts = len(attempts)
    avg_score = 0
    if total_attempts > 0:
        total_perc = sum((a.score / a.total_questions * 100) for a in attempts if a.total_questions > 0)
        avg_score = total_perc / total_attempts
        
    gamification = GamificationService.get_or_create_gamification(user_id)
    
    # Prepare subject-wise progress
    subjects_progress = []
    subjects = Subject.query.filter_by(user_id=user_id).all()
    for sub in subjects:
        sub_topics_count = len(sub.topics)
        sub_completed = sum(1 for t in sub.topics if t.is_completed)
        progress = (sub_completed / sub_topics_count * 100) if sub_topics_count > 0 else 0
        subjects_progress.append({
            'id': sub.id,
            'name': sub.name,
            'progress': progress
        })
        
    return jsonify({
        "stats": {
            "total_subjects": total_subjects,
            "total_topics": total_topics,
            "completed_topics": completed_topics,
            "quiz_attempts": total_attempts,
            "quiz_accuracy": round(avg_score, 2)
        },
        "gamification": gamification.to_dict(),
        "subjects_progress": subjects_progress
    }), 200
