from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.topic import Topic
from models.subject import Subject
from . import topics_bp
from utils.decorators import student_required
from services.gamification_service import GamificationService

def get_user_topic(topic_id, user_id):
    # Ensure the topic belongs to the user via subject
    return Topic.query.join(Subject).filter(Topic.id == topic_id, Subject.user_id == user_id).first()

@topics_bp.route('/<int:id>', methods=['PUT'])
@student_required()
def update_topic(id):
    user_id = get_jwt_identity()
    topic = get_user_topic(id, user_id)
    if not topic:
        return jsonify({"error": "Topic not found"}), 404
        
    data = request.get_json()
    
    if 'name' in data:
        topic.name = data['name']
    if 'description' in data:
        topic.description = data['description']
    if 'study_time_minutes' in data:
        topic.study_time_minutes = data['study_time_minutes']
        
    # Check if marking as completed for the first time
    if 'is_completed' in data:
        was_completed = topic.is_completed
        topic.is_completed = data['is_completed']
        
        # Gamification: award XP for completing a topic
        if topic.is_completed and not was_completed:
            GamificationService.add_xp(user_id, 'topic_completed', 1)
            
    db.session.commit()
    return jsonify(topic.to_dict()), 200

@topics_bp.route('/<int:id>', methods=['DELETE'])
@student_required()
def delete_topic(id):
    user_id = get_jwt_identity()
    topic = get_user_topic(id, user_id)
    if not topic:
        return jsonify({"error": "Topic not found"}), 404
        
    db.session.delete(topic)
    db.session.commit()
    return jsonify({"message": "Topic deleted"}), 200

@topics_bp.route('/<int:id>/resources', methods=['GET'])
@student_required()
def get_topic_resources(id):
    user_id = get_jwt_identity()
    topic = get_user_topic(id, user_id)
    if not topic:
        return jsonify({"error": "Topic not found"}), 404
        
    return jsonify([r.to_dict() for r in topic.resources]), 200

@topics_bp.route('/<int:id>/resources', methods=['POST'])
@student_required()
def add_topic_resource(id):
    user_id = get_jwt_identity()
    topic = get_user_topic(id, user_id)
    if not topic:
        return jsonify({"error": "Topic not found"}), 404
        
    data = request.get_json()
    title = data.get('title')
    resource_type = data.get('resource_type')
    url_or_path = data.get('url_or_path')
    
    if not all([title, resource_type, url_or_path]):
        return jsonify({"error": "Missing required fields"}), 400
        
    from models.resource import Resource
    from services.youtube_service import YouTubeService
    from services.pdf_service import PDFService
    
    extracted_text = ""
    if resource_type == 'youtube':
        extracted_text = YouTubeService.get_transcript(url_or_path)
    elif resource_type == 'website':
        extracted_text = PDFService.process_file(url_or_path, 'html') # Fallback extracting HTML url text
    elif resource_type == 'pdf':
        extracted_text = "PDF processing requires file upload explicitly."
        
    resource = Resource(
        title=title,
        resource_type=resource_type,
        url_or_path=url_or_path,
        extracted_text=extracted_text,
        topic_id=id
    )
    
    db.session.add(resource)
    db.session.commit()
    
    return jsonify(resource.to_dict()), 201
