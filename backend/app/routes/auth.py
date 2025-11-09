from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.utils.jwt_utils import generate_token, require_auth
from app.utils.serializers import serialize_doc

bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@bp.route('/register', methods=['POST'])
def register():
    """Register a new user"""
    data = request.get_json()

    email = data.get('email')
    password = data.get('password')
    name = data.get('name')

    if not email or not password or not name:
        return jsonify({'error': 'Missing required fields'}), 400

    user_model = User(db)

    # Check if user already exists
    if user_model.find_by_email(email):
        return jsonify({'error': 'User already exists'}), 400

    # Create user
    user = user_model.create(email, password, name, role='user')

    # Generate token
    token = generate_token(user['_id'], user['email'], user['role'])

    return jsonify({
        'token': token,
        'user': {
            'id': str(user['_id']),
            'email': user['email'],
            'name': user['name'],
            'role': user['role']
        }
    }), 201

@bp.route('/login', methods=['POST'])
def login():
    """Login user"""
    data = request.get_json()

    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Missing email or password'}), 400

    user_model = User(db)
    user = user_model.find_by_email(email)

    if not user or not user_model.verify_password(password, user['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    # Generate token
    token = generate_token(user['_id'], user['email'], user['role'])

    return jsonify({
        'token': token,
        'user': {
            'id': str(user['_id']),
            'email': user['email'],
            'name': user['name'],
            'role': user['role']
        }
    }), 200

@bp.route('/me', methods=['GET'])
@require_auth
def get_current_user():
    """Get current user info"""
    user_model = User(db)
    user = user_model.find_by_id(request.user['user_id'])

    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'id': str(user['_id']),
        'email': user['email'],
        'name': user['name'],
        'role': user['role']
    }), 200
