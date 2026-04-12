from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.quiz import AdminQuiz, QuizAttempt
from . import quiz_bp
from utils.decorators import student_required
from services.gamification_service import GamificationService
import json

@quiz_bp.route('', methods=['GET'])
@student_required()
def get_available_quizzes():
    # Only return quizzes where there's an AdminQuiz generated
    quizzes = AdminQuiz.query.all()
    return jsonify([q.to_dict(include_answers=False) for q in quizzes]), 200

@quiz_bp.route('/<int:id>/attempt', methods=['POST'])
@student_required()
def submit_attempt(id):
    user_id = get_jwt_identity()
    quiz = AdminQuiz.query.get(id)
    if not quiz:
        return jsonify({"error": "Quiz not found"}), 404
        
    data = request.get_json()
    answers = data.get('answers', []) # Array of objects with question and submitted_answer
    
    # Simple scoring logic
    score = 0
    total = len(quiz.questions)
    
    # Create map for lookup
    correct_answers_map = {q['question']: q.get('correct_answer', '') for q in quiz.questions}
    
    graded_answers = []
    
    for ans in answers:
        q_text = ans.get('question')
        sub_ans = ans.get('submitted_answer')
        q_type = ans.get('type')
        
        correct_ans = correct_answers_map.get(q_text, '')
        is_correct = False
        
        if q_type in ['mcq', 'true_false']:
            is_correct = (sub_ans == correct_ans)
        elif q_type == 'short_answer':
            # Loose comparison for short answer or just mark them manually / 0 score for now. Assuming loose if includes some string
            # For simplicity, if they aren't blank we give partial or need AI to grade. 
            # We'll just do exact match or leave it as manually graded (default 0 for now unless exact match).
            is_correct = (sub_ans.strip().lower() == correct_ans.strip().lower())
            
        if is_correct:
            score += 1
            
        graded_answers.append({
            'question': q_text,
            'submitted_answer': sub_ans,
            'correct_answer': correct_ans,
            'is_correct': is_correct
        })
        
    attempt = QuizAttempt(
        quiz_id=id,
        student_id=user_id,
        score=score,
        total_questions=total,
    )
    attempt.answers = graded_answers
    db.session.add(attempt)
    db.session.commit()
    
    # Add Gamification XP based on correct answers
    GamificationService.add_xp(user_id, 'quiz_correct_answer', score)
    
    return jsonify({
        "attempt_id": attempt.id,
        "score": score,
        "total_questions": total,
        "percentage": (score / total) * 100 if total > 0 else 0,
        "graded_answers": graded_answers
    }), 201
