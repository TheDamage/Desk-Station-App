from flask import Blueprint, request, jsonify
from datetime import datetime
from app import db
from app.models.reservation import Reservation
from app.models.desk import Desk
from app.models.parking import Parking
from app.utils.jwt_utils import require_auth
from app.utils.serializers import serialize_doc

bp = Blueprint('reservations', __name__, url_prefix='/api/reservations')

@bp.route('', methods=['POST'])
@require_auth
def create_reservation():
    """Create a new reservation"""
    data = request.get_json()

    resource_type = data.get('resource_type')  # "desk" or "parking"
    resource_id = data.get('resource_id')
    date_str = data.get('date')  # ISO format date string

    if not resource_type or not resource_id or not date_str:
        return jsonify({'error': 'Missing required fields'}), 400

    if resource_type not in ['desk', 'parking']:
        return jsonify({'error': 'Invalid resource type'}), 400

    try:
        # Parse date (expecting YYYY-MM-DD format)
        date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        # Set to beginning of day
        date = datetime.combine(date.date(), datetime.min.time())
    except ValueError:
        return jsonify({'error': 'Invalid date format'}), 400

    # Check if date is in the future or today
    if date.date() < datetime.utcnow().date():
        return jsonify({'error': 'Cannot reserve for past dates'}), 400

    # Verify resource exists
    if resource_type == 'desk':
        desk_model = Desk(db)
        resource = desk_model.find_by_id(resource_id)
    else:
        parking_model = Parking(db)
        resource = parking_model.find_by_id(resource_id)

    if not resource:
        return jsonify({'error': 'Resource not found'}), 404

    # Create reservation
    reservation_model = Reservation(db)
    user_id = request.user['user_id']

    reservation = reservation_model.create(user_id, resource_type, resource_id, date)

    if not reservation:
        return jsonify({'error': 'Resource already reserved for this date'}), 409

    return jsonify(serialize_doc(reservation)), 201

@bp.route('/my', methods=['GET'])
@require_auth
def get_my_reservations():
    """Get current user's reservations"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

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
    user_id = request.user['user_id']

    reservations = reservation_model.get_user_reservations(user_id, start, end)

    # Populate resource details
    desk_model = Desk(db)
    parking_model = Parking(db)

    for reservation in reservations:
        if reservation['resource_type'] == 'desk':
            resource = desk_model.find_by_id(str(reservation['resource_id']))
        else:
            resource = parking_model.find_by_id(str(reservation['resource_id']))

        reservation['resource'] = serialize_doc(resource)

    return jsonify(serialize_doc(reservations)), 200

@bp.route('/<reservation_id>/check-in', methods=['POST'])
@require_auth
def check_in(reservation_id):
    """Check in to a reservation"""
    reservation_model = Reservation(db)
    reservation = reservation_model.find_by_id(reservation_id)

    if not reservation:
        return jsonify({'error': 'Reservation not found'}), 404

    # Verify reservation belongs to current user
    if str(reservation['user_id']) != request.user['user_id']:
        return jsonify({'error': 'Unauthorized'}), 403

    success = reservation_model.check_in(reservation_id)

    if not success:
        return jsonify({'error': 'Check-in not allowed. Must be on reservation date within check-in window.'}), 400

    updated_reservation = reservation_model.find_by_id(reservation_id)
    return jsonify(serialize_doc(updated_reservation)), 200

@bp.route('/<reservation_id>', methods=['DELETE'])
@require_auth
def cancel_reservation(reservation_id):
    """Cancel a reservation"""
    reservation_model = Reservation(db)
    reservation = reservation_model.find_by_id(reservation_id)

    if not reservation:
        return jsonify({'error': 'Reservation not found'}), 404

    # Verify reservation belongs to current user
    if str(reservation['user_id']) != request.user['user_id']:
        return jsonify({'error': 'Unauthorized'}), 403

    success = reservation_model.cancel(reservation_id)

    if not success:
        return jsonify({'error': 'Failed to cancel reservation'}), 400

    return jsonify({'message': 'Reservation cancelled'}), 200

@bp.route('/available/<resource_type>', methods=['GET'])
@require_auth
def get_available_resources(resource_type):
    """Get available resources for a specific date"""
    date_str = request.args.get('date')

    if not date_str:
        return jsonify({'error': 'Date parameter required'}), 400

    if resource_type not in ['desk', 'parking']:
        return jsonify({'error': 'Invalid resource type'}), 400

    try:
        date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        date = datetime.combine(date.date(), datetime.min.time())
    except ValueError:
        return jsonify({'error': 'Invalid date format'}), 400

    reservation_model = Reservation(db)
    reserved_ids = reservation_model.get_available_resources(resource_type, date)

    # Get all resources
    if resource_type == 'desk':
        model = Desk(db)
    else:
        model = Parking(db)

    all_resources = model.get_all()

    # Filter out reserved ones
    available = [r for r in all_resources if r['_id'] not in reserved_ids]

    return jsonify(serialize_doc(available)), 200
