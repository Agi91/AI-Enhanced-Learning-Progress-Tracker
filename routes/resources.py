from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.resource import Resource
from models.topic import Topic
from models.subject import Subject
from . import resources_bp
from utils.decorators import student_required

@resources_bp.route('/<int:id>', methods=['DELETE'])
@student_required()
def delete_resource(id):
    user_id = get_jwt_identity()
    
    # We must ensure the user owns the resource through subject -> topic -> resource
    resource = Resource.query.join(Topic).join(Subject).filter(
        Resource.id == id,
        Subject.user_id == user_id
    ).first()
    
    if not resource:
        return jsonify({"error": "Resource not found"}), 404
        
    db.session.delete(resource)
    db.session.commit()
    return jsonify({"message": "Resource deleted"}), 200
