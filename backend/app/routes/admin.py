from flask import Blueprint, request, jsonify
from datetime import datetime
from app import db
from app.models.desk import Desk
from app.models.parking import Parking
from app.models.reservation import Reservation
from app.models.user import User
from app.utils.jwt_utils import require_admin
from app.utils.serializers import serialize_doc

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

# Desk Management
@bp.route('/desks', methods=['POST'])
@require_admin
def create_desk():
    """Create a new desk (admin only)"""
    data = request.get_json()

    number = data.get('number')
    description = data.get('description', '')
    peripherals = data.get('peripherals', {})

    if not number:
        return jsonify({'error': 'Desk number is required'}), 400

    desk_model = Desk(db)

    # Check if desk number already exists
    if desk_model.find_by_number(number):
        return jsonify({'error': 'Desk number already exists'}), 409

    desk = desk_model.create(number, description, peripherals)
    return jsonify(serialize_doc(desk)), 201

@bp.route('/desks/<desk_id>', methods=['PUT'])
@require_admin
def update_desk(desk_id):
    """Update a desk (admin only)"""
    data = request.get_json()
    desk_model = Desk(db)

    # Verify desk exists
    if not desk_model.find_by_id(desk_id):
        return jsonify({'error': 'Desk not found'}), 404

    # Prepare update data
    update_data = {}
    if 'number' in data:
        # Check if new number already exists
        existing = desk_model.find_by_number(data['number'])
        if existing and str(existing['_id']) != desk_id:
            return jsonify({'error': 'Desk number already exists'}), 409
        update_data['number'] = data['number']

    if 'description' in data:
        update_data['description'] = data['description']

    if 'peripherals' in data:
        update_data['peripherals'] = data['peripherals']

    if 'is_active' in data:
        update_data['is_active'] = data['is_active']

    success = desk_model.update(desk_id, update_data)

    if not success:
        return jsonify({'error': 'Failed to update desk'}), 400

    updated_desk = desk_model.find_by_id(desk_id)
    return jsonify(serialize_doc(updated_desk)), 200

@bp.route('/desks/<desk_id>', methods=['DELETE'])
@require_admin
def delete_desk(desk_id):
    """Delete a desk (admin only)"""
    desk_model = Desk(db)

    if not desk_model.find_by_id(desk_id):
        return jsonify({'error': 'Desk not found'}), 404

    success = desk_model.delete(desk_id)

    if not success:
        return jsonify({'error': 'Failed to delete desk'}), 400

    return jsonify({'message': 'Desk deleted successfully'}), 200

# Parking Management
@bp.route('/parkings', methods=['POST'])
@require_admin
def create_parking():
    """Create a new parking spot (admin only)"""
    data = request.get_json()

    number = data.get('number')
    description = data.get('description', '')

    if not number:
        return jsonify({'error': 'Parking number is required'}), 400

    parking_model = Parking(db)

    # Check if parking number already exists
    if parking_model.find_by_number(number):
        return jsonify({'error': 'Parking number already exists'}), 409

    parking = parking_model.create(number, description)
    return jsonify(serialize_doc(parking)), 201

@bp.route('/parkings/<parking_id>', methods=['PUT'])
@require_admin
def update_parking(parking_id):
    """Update a parking spot (admin only)"""
    data = request.get_json()
    parking_model = Parking(db)

    # Verify parking exists
    if not parking_model.find_by_id(parking_id):
        return jsonify({'error': 'Parking not found'}), 404

    # Prepare update data
    update_data = {}
    if 'number' in data:
        # Check if new number already exists
        existing = parking_model.find_by_number(data['number'])
        if existing and str(existing['_id']) != parking_id:
            return jsonify({'error': 'Parking number already exists'}), 409
        update_data['number'] = data['number']

    if 'description' in data:
        update_data['description'] = data['description']

    if 'is_active' in data:
        update_data['is_active'] = data['is_active']

    success = parking_model.update(parking_id, update_data)

    if not success:
        return jsonify({'error': 'Failed to update parking'}), 400

    updated_parking = parking_model.find_by_id(parking_id)
    return jsonify(serialize_doc(updated_parking)), 200

@bp.route('/parkings/<parking_id>', methods=['DELETE'])
@require_admin
def delete_parking(parking_id):
    """Delete a parking spot (admin only)"""
    parking_model = Parking(db)

    if not parking_model.find_by_id(parking_id):
        return jsonify({'error': 'Parking not found'}), 404

    success = parking_model.delete(parking_id)

    if not success:
        return jsonify({'error': 'Failed to delete parking'}), 400

    return jsonify({'message': 'Parking deleted successfully'}), 200

# Reservation Management
@bp.route('/reservations', methods=['GET'])
@require_admin
def get_all_reservations():
    """Get all reservations (admin only)"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    status = request.args.get('status')

    start = None
    end = None

    if start_date:
        try:
            start = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid start_date format'}), 400

    if end_date:
        try:
            end = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid end_date format'}), 400

    reservation_model = Reservation(db)
    reservations = reservation_model.get_all_reservations(start, end, status)

    # Populate user and resource details
    user_model = User(db)
    desk_model = Desk(db)
    parking_model = Parking(db)

    for reservation in reservations:
        user = user_model.find_by_id(str(reservation['user_id']))
        reservation['user'] = {
            'id': str(user['_id']),
            'name': user['name'],
            'email': user['email']
        } if user else None

        if reservation['resource_type'] == 'desk':
            resource = desk_model.find_by_id(str(reservation['resource_id']))
        else:
            resource = parking_model.find_by_id(str(reservation['resource_id']))

        reservation['resource'] = serialize_doc(resource)

    return jsonify(serialize_doc(reservations)), 200

@bp.route('/users', methods=['GET'])
@require_admin
def get_all_users():
    """Get all users (admin only)"""
    user_model = User(db)
    users = user_model.get_all()

    # Remove password field
    for user in users:
        user.pop('password', None)

    return jsonify(serialize_doc(users)), 200
