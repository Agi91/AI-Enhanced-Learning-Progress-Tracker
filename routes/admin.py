from flask import request, jsonify, current_app
from flask_jwt_extended import jwt_required
from werkzeug.utils import secure_filename
import os
import csv
from io import StringIO
from models import db
from models.user import User
from models.material import Material
from models.quiz import AdminQuiz
from models.admin import Announcement, PlatformSetting, AILog
from . import admin_bp
from utils.decorators import admin_required
from services.pdf_service import PDFService
from services.gemini_service import GeminiService

@admin_bp.route('/stats', methods=['GET'])
@admin_required()
def get_stats():
    total_users = User.query.filter_by(role='student').count()
    total_quizzes = AdminQuiz.query.count()
    ai_calls = AILog.query.count()
    
    return jsonify({
        "total_users": total_users,
        "total_quizzes": total_quizzes,
        "ai_calls": ai_calls
    }), 200

@admin_bp.route('/users', methods=['GET'])
@admin_required()
def get_users():
    users = User.query.filter_by(role='student').all()
    user_data = []
    
    for u in users:
        attempts = len(u.quiz_attempts)
        avg_score = 0
        if attempts > 0:
            avg_score = sum((a.score / a.total_questions * 100) for a in u.quiz_attempts if a.total_questions > 0) / attempts
            
        ud = u.to_dict()
        ud['attempts'] = attempts
        ud['avg_score'] = round(avg_score, 2)
        user_data.append(ud)
        
    return jsonify(user_data), 200

@admin_bp.route('/users/<int:id>/allow', methods=['PATCH'])
@admin_required()
def allow_user(id):
    user = User.query.filter_by(id=id, role='student').first()
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    user.is_allowed = True
    db.session.commit()
    return jsonify({"message": "User allowed"}), 200

@admin_bp.route('/users/<int:id>/block', methods=['PATCH'])
@admin_required()
def block_user(id):
    user = User.query.filter_by(id=id, role='student').first()
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    user.is_allowed = False
    db.session.commit()
    return jsonify({"message": "User blocked"}), 200

@admin_bp.route('/users/<int:id>', methods=['DELETE'])
@admin_required()
def delete_user(id):
    user = User.query.filter_by(id=id, role='student').first()
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted"}), 200

@admin_bp.route('/upload', methods=['POST'])
@admin_required()
def upload_material():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    file = request.files['file']
    title = request.form.get('title', 'Untitled')
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file:
        filename = secure_filename(file.filename)
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        extracted_text = PDFService.process_file(file_path, ext)
        
        from flask_jwt_extended import get_jwt_identity
        uploader_id = get_jwt_identity()
        
        material = Material(
            title=title,
            file_path=file_path,
            file_type=ext,
            extracted_text=extracted_text,
            uploader_id=uploader_id
        )
        db.session.add(material)
        db.session.commit()
        
        return jsonify(material.to_dict()), 201

@admin_bp.route('/materials/<int:id>', methods=['DELETE'])
@admin_required()
def delete_material(id):
    material = Material.query.get(id)
    if not material:
        return jsonify({"error": "Material not found"}), 404
        
    # Remove file
    if os.path.exists(material.file_path):
        os.remove(material.file_path)
        
    db.session.delete(material)
    db.session.commit()
    return jsonify({"message": "Material deleted"}), 200

@admin_bp.route('/materials/<int:id>/generate-quiz', methods=['POST'])
@admin_required()
def generate_quiz(id):
    material = Material.query.get(id)
    if not material:
        return jsonify({"error": "Material not found"}), 404
        
    if not material.extracted_text:
        return jsonify({"error": "No text available in material"}), 400
        
    # Check if quiz already exists to avoid dupes or overwrite handles
    existing_quiz = AdminQuiz.query.filter_by(material_id=material.id).first()
    if existing_quiz:
        return jsonify({"error": "Quiz already generated for this material. Delete it first if you want a new one."}), 400
        
    from flask_jwt_extended import get_jwt_identity
    admin_id = get_jwt_identity()
    
    questions = GeminiService.create_admin_quiz(material.extracted_text, admin_id)
    
    if not questions:
        return jsonify({"error": "AI failed to generate quiz questions."}), 500
        
    quiz = AdminQuiz(material_id=material.id)
    quiz.questions = questions
    db.session.add(quiz)
    db.session.commit()
    
    return jsonify(quiz.to_dict(include_answers=True)), 201

@admin_bp.route('/announcements', methods=['GET', 'POST'])
@jwt_required() # Students can GET, Admin can POST
def handle_announcements():
    from flask_jwt_extended import get_jwt_identity
    user = User.query.get(get_jwt_identity())
    
    if request.method == 'POST':
        if user.role != 'admin':
            return jsonify({"error": "Admin privileges required"}), 403
            
        data = request.get_json()
        title = data.get('title')
        content = data.get('content')
        if not title or not content:
            return jsonify({"error": "Missing title or content"}), 400
            
        ann = Announcement(title=title, content=content)
        db.session.add(ann)
        db.session.commit()
        return jsonify(ann.to_dict()), 201
        
    announcements = Announcement.query.order_by(Announcement.created_at.desc()).all()
    return jsonify([a.to_dict() for a in announcements]), 200

@admin_bp.route('/announcements/<int:id>', methods=['DELETE'])
@admin_required()
def delete_announcement(id):
    ann = Announcement.query.get(id)
    if not ann:
        return jsonify({"error": "Announcement not found"}), 404
    db.session.delete(ann)
    db.session.commit()
    return jsonify({"message": "Deleted"}), 200

@admin_bp.route('/settings', methods=['GET', 'POST'])
@admin_required()
def platform_settings():
    if request.method == 'POST':
        data = request.get_json()
        for k, v in data.items():
            setting = PlatformSetting.query.get(k)
            if setting:
                setting.value = str(v)
            else:
                db.session.add(PlatformSetting(key=k, value=str(v)))
        db.session.commit()
        return jsonify({"message": "Settings updated"}), 200
        
    settings = PlatformSetting.query.all()
    return jsonify({s.key: s.value for s in settings}), 200

@admin_bp.route('/export/users', methods=['GET'])
@admin_required()
def export_users():
    users = User.query.filter_by(role='student').all()
    
    si = StringIO()
    cw = csv.writer(si)
    cw.writerow(['ID', 'Name', 'Email', 'Is Allowed', 'Created At'])
    
    for u in users:
        cw.writerow([u.id, u.name, u.email, u.is_allowed, u.created_at.isoformat()])
        
    from flask import Response
    output = si.getvalue()
    return Response(
        output,
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=users.csv"}
    )
