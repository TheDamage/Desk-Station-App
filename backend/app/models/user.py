from datetime import datetime
from bson import ObjectId
import bcrypt

class User:
    def __init__(self, db):
        self.collection = db.users
        self._ensure_indexes()

    def _ensure_indexes(self):
        self.collection.create_index("email", unique=True)

    def create(self, email, password, name, role="user"):
        """Create a new user"""
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

        user = {
            "email": email,
            "password": hashed_password,
            "name": name,
            "role": role,  # "admin" or "user"
            "created_at": datetime.utcnow()
        }

        result = self.collection.insert_one(user)
        user['_id'] = result.inserted_id
        return user

    def find_by_email(self, email):
        """Find user by email"""
        return self.collection.find_one({"email": email})

    def find_by_id(self, user_id):
        """Find user by ID"""
        return self.collection.find_one({"_id": ObjectId(user_id)})

    def verify_password(self, password, hashed_password):
        """Verify password"""
        return bcrypt.checkpw(password.encode('utf-8'), hashed_password)

    def get_all(self):
        """Get all users"""
        return list(self.collection.find())
