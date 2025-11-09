from datetime import datetime
from bson import ObjectId

class Parking:
    def __init__(self, db):
        self.collection = db.parkings
        self._ensure_indexes()

    def _ensure_indexes(self):
        self.collection.create_index("number", unique=True)

    def create(self, number, description=""):
        """Create a new parking spot

        Args:
            number: Parking spot identifier number
            description: Optional description (e.g., "Covered", "Near entrance")
        """
        parking = {
            "number": number,
            "description": description,
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        result = self.collection.insert_one(parking)
        parking['_id'] = result.inserted_id
        return parking

    def find_by_id(self, parking_id):
        """Find parking by ID"""
        return self.collection.find_one({"_id": ObjectId(parking_id)})

    def find_by_number(self, number):
        """Find parking by number"""
        return self.collection.find_one({"number": number})

    def get_all(self, active_only=True):
        """Get all parking spots"""
        query = {"is_active": True} if active_only else {}
        return list(self.collection.find(query))

    def update(self, parking_id, update_data):
        """Update parking spot"""
        update_data['updated_at'] = datetime.utcnow()
        result = self.collection.update_one(
            {"_id": ObjectId(parking_id)},
            {"$set": update_data}
        )
        return result.modified_count > 0

    def delete(self, parking_id):
        """Soft delete parking spot"""
        return self.update(parking_id, {"is_active": False})
