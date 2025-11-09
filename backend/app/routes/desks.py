from flask import Blueprint, request, jsonify
from app import db
from app.models.desk import Desk
from app.utils.jwt_utils import require_auth
from app.utils.serializers import serialize_doc

bp = Blueprint('desks', __name__, url_prefix='/api/desks')

@bp.route('', methods=['GET'])
@require_auth
def get_desks():
    """Get all desks"""
    desk_model = Desk(db)
    desks = desk_model.get_all()
    return jsonify(serialize_doc(desks)), 200

@bp.route('/<desk_id>', methods=['GET'])
@require_auth
def get_desk(desk_id):
    """Get a specific desk"""
    desk_model = Desk(db)
    desk = desk_model.find_by_id(desk_id)

    if not desk:
        return jsonify({'error': 'Desk not found'}), 404

    return jsonify(serialize_doc(desk)), 200
