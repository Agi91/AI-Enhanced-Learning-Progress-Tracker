from flask import jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from werkzeug.utils import secure_filename
from models import db
from models.material import Material
from . import materials_bp

# This endpoint is accessed by both students (to list) and admins (to upload, managed via admin.py as well but materials lists)
@materials_bp.route('', methods=['GET'])
@jwt_required()
def get_materials():
    materials = Material.query.all()
    # Return brief info
    return jsonify([m.to_dict() for m in materials]), 200
