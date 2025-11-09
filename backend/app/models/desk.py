from datetime import datetime
from bson import ObjectId

class Desk:
    def __init__(self, db):
        self.collection = db.desks
        self._ensure_indexes()

    def _ensure_indexes(self):
        self.collection.create_index("number", unique=True)

    def create(self, number, description, peripherals):
        """Create a new desk

        Args:
            number: Desk identifier number
            description: General description
            peripherals: Dict with peripheral details
                e.g., {
                    "monitors": 2,
                    "keyboard": "wireless",
                    "mouse": "wireless",
                    "other": "USB-C dock, headset"
                }
        """
        desk = {
            "number": number,
            "description": description,
            "peripherals": peripherals,
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        result = self.collection.insert_one(desk)
        desk['_id'] = result.inserted_id
        return desk

    def find_by_id(self, desk_id):
        """Find desk by ID"""
        return self.collection.find_one({"_id": ObjectId(desk_id)})

    def find_by_number(self, number):
        """Find desk by number"""
        return self.collection.find_one({"number": number})

    def get_all(self, active_only=True):
        """Get all desks"""
        query = {"is_active": True} if active_only else {}
        return list(self.collection.find(query))

    def update(self, desk_id, update_data):
        """Update desk"""
        update_data['updated_at'] = datetime.utcnow()
        result = self.collection.update_one(
            {"_id": ObjectId(desk_id)},
            {"$set": update_data}
        )
        return result.modified_count > 0

    def delete(self, desk_id):
        """Soft delete desk"""
        return self.update(desk_id, {"is_active": False})
