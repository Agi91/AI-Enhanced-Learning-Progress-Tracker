from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.topic import Topic
from models.subject import Subject
from . import ai_bp
from utils.decorators import student_required
from services.gemini_service import GeminiService

def get_topic_text(topic_id, user_id):
    topic = Topic.query.join(Subject).filter(Topic.id == topic_id, Subject.user_id == user_id).first()
    if not topic:
        return None
        
    # Aggregate text from resources
    text_content = f"Topic: {topic.name}\n{topic.description}\n"
    for res in topic.resources:
        if res.extracted_text:
            text_content += res.extracted_text + "\n"
            
    return text_content

@ai_bp.route('/generate-quiz/<int:topic_id>', methods=['POST'])
@student_required()
def generate_quiz(topic_id):
    user_id = get_jwt_identity()
    text = get_topic_text(topic_id, user_id)
    if text is None:
        return jsonify({"error": "Topic not found"}), 404
        
    if not text.strip():
        return jsonify({"error": "No content available to generate quiz."}), 400
        
    quiz = GeminiService.create_topic_mcq(text, user_id)
    return jsonify(quiz), 200

@ai_bp.route('/summarize/<int:topic_id>', methods=['POST'])
@student_required()
def summarize_topic(topic_id):
    user_id = get_jwt_identity()
    text = get_topic_text(topic_id, user_id)
    if text is None:
        return jsonify({"error": "Topic not found"}), 404
        
    summary = GeminiService.create_topic_summary(text, user_id)
    return jsonify(summary), 200

@ai_bp.route('/practice/<int:topic_id>', methods=['POST'])
@student_required()
def practice_questions(topic_id):
    user_id = get_jwt_identity()
    text = get_topic_text(topic_id, user_id)
    if text is None:
        return jsonify({"error": "Topic not found"}), 404
        
    qs = GeminiService.create_practice_questions(text, user_id)
    return jsonify(qs), 200
