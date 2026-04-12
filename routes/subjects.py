from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.subject import Subject
from . import subjects_bp
from utils.decorators import student_required

@subjects_bp.route('', methods=['GET'])
@student_required()
def get_subjects():
    user_id = get_jwt_identity()
    subjects = Subject.query.filter_by(user_id=user_id).all()
    return jsonify([sub.to_dict() for sub in subjects]), 200

@subjects_bp.route('', methods=['POST'])
@student_required()
def create_subject():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    name = data.get('name')
    if not name:
        return jsonify({"error": "Subject name is required"}), 400
        
    subject = Subject(name=name, description=data.get('description', ''), user_id=user_id)
    db.session.add(subject)
    db.session.commit()
    
    return jsonify(subject.to_dict()), 201

@subjects_bp.route('/<int:id>', methods=['PUT'])
@student_required()
def update_subject(id):
    user_id = get_jwt_identity()
    subject = Subject.query.filter_by(id=id, user_id=user_id).first()
    if not subject:
        return jsonify({"error": "Subject not found"}), 404
        
    data = request.get_json()
    if 'name' in data:
        subject.name = data['name']
    if 'description' in data:
        subject.description = data['description']
        
    db.session.commit()
    return jsonify(subject.to_dict()), 200

@subjects_bp.route('/<int:id>', methods=['DELETE'])
@student_required()
def delete_subject(id):
    user_id = get_jwt_identity()
    subject = Subject.query.filter_by(id=id, user_id=user_id).first()
    if not subject:
        return jsonify({"error": "Subject not found"}), 404
        
    db.session.delete(subject)
    db.session.commit()
    return jsonify({"message": "Subject deleted"}), 200

@subjects_bp.route('/<int:id>/topics', methods=['GET'])
@student_required()
def get_subject_topics(id):
    user_id = get_jwt_identity()
    subject = Subject.query.filter_by(id=id, user_id=user_id).first()
    if not subject:
        return jsonify({"error": "Subject not found"}), 404
        
    return jsonify([t.to_dict() for t in subject.topics]), 200

@subjects_bp.route('/<int:id>/topics', methods=['POST'])
@student_required()
def create_topic(id):
    user_id = get_jwt_identity()
    subject = Subject.query.filter_by(id=id, user_id=user_id).first()
    if not subject:
        return jsonify({"error": "Subject not found"}), 404
        
    data = request.get_json()
    name = data.get('name')
    if not name:
        return jsonify({"error": "Topic name is required"}), 400
        
    from models.topic import Topic
    topic = Topic(name=name, description=data.get('description', ''), subject_id=id)
    db.session.add(topic)
    db.session.commit()
    
    return jsonify(topic.to_dict()), 201
