from flask import Blueprint, request, jsonify
from app import db
from app.models.parking import Parking
from app.utils.jwt_utils import require_auth
from app.utils.serializers import serialize_doc

bp = Blueprint('parkings', __name__, url_prefix='/api/parkings')

@bp.route('', methods=['GET'])
@require_auth
def get_parkings():
    """Get all parking spots"""
    parking_model = Parking(db)
    parkings = parking_model.get_all()
    return jsonify(serialize_doc(parkings)), 200

@bp.route('/<parking_id>', methods=['GET'])
@require_auth
def get_parking(parking_id):
    """Get a specific parking spot"""
    parking_model = Parking(db)
    parking = parking_model.find_by_id(parking_id)

    if not parking:
        return jsonify({'error': 'Parking not found'}), 404

    return jsonify(serialize_doc(parking)), 200
