from datetime import datetime, timedelta
from bson import ObjectId

class Reservation:
    def __init__(self, db):
        self.collection = db.reservations
        self._ensure_indexes()

    def _ensure_indexes(self):
        self.collection.create_index([("resource_type", 1), ("resource_id", 1), ("date", 1)])
        self.collection.create_index("user_id")
        self.collection.create_index("status")

    def create(self, user_id, resource_type, resource_id, date):
        """Create a new reservation

        Args:
            user_id: User ID making the reservation
            resource_type: "desk" or "parking"
            resource_id: ID of the desk or parking spot
            date: Date of the reservation (datetime object, date only)
        """
        # Check if resource is already reserved for this date
        existing = self.collection.find_one({
            "resource_type": resource_type,
            "resource_id": ObjectId(resource_id),
            "date": date,
            "status": {"$in": ["pending", "confirmed"]}
        })

        if existing:
            return None

        reservation = {
            "user_id": ObjectId(user_id),
            "resource_type": resource_type,
            "resource_id": ObjectId(resource_id),
            "date": date,
            "status": "pending",  # "pending", "confirmed", "cancelled", "expired"
            "check_in_time": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        result = self.collection.insert_one(reservation)
        reservation['_id'] = result.inserted_id
        return reservation

    def find_by_id(self, reservation_id):
        """Find reservation by ID"""
        return self.collection.find_one({"_id": ObjectId(reservation_id)})

    def get_user_reservations(self, user_id, start_date=None, end_date=None):
        """Get all reservations for a user"""
        query = {"user_id": ObjectId(user_id)}

        if start_date and end_date:
            query["date"] = {"$gte": start_date, "$lte": end_date}

        return list(self.collection.find(query).sort("date", 1))

    def get_resource_reservations(self, resource_type, resource_id, start_date=None, end_date=None):
        """Get all reservations for a specific resource"""
        query = {
            "resource_type": resource_type,
            "resource_id": ObjectId(resource_id),
            "status": {"$in": ["pending", "confirmed"]}
        }

        if start_date and end_date:
            query["date"] = {"$gte": start_date, "$lte": end_date}

        return list(self.collection.find(query).sort("date", 1))

    def get_all_reservations(self, start_date=None, end_date=None, status=None):
        """Get all reservations (admin)"""
        query = {}

        if start_date and end_date:
            query["date"] = {"$gte": start_date, "$lte": end_date}

        if status:
            query["status"] = status

        return list(self.collection.find(query).sort("date", 1))

    def check_in(self, reservation_id):
        """Check in to a reservation"""
        reservation = self.find_by_id(reservation_id)

        if not reservation:
            return False

        # Check if reservation date is today
        if reservation['date'].date() != datetime.utcnow().date():
            return False

        # Check if it's within 1 hour before the start of the day
        # Assuming work day starts at 8:00 AM
        now = datetime.utcnow()
        reservation_date = reservation['date']
        check_in_window_start = datetime.combine(reservation_date.date(), datetime.min.time()) + timedelta(hours=7)  # 7:00 AM

        if now < check_in_window_start:
            return False

        result = self.collection.update_one(
            {"_id": ObjectId(reservation_id)},
            {
                "$set": {
                    "status": "confirmed",
                    "check_in_time": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                }
            }
        )

        return result.modified_count > 0

    def cancel(self, reservation_id):
        """Cancel a reservation"""
        result = self.collection.update_one(
            {"_id": ObjectId(reservation_id)},
            {
                "$set": {
                    "status": "cancelled",
                    "updated_at": datetime.utcnow()
                }
            }
        )
        return result.modified_count > 0

    def expire_pending_reservations(self):
        """Expire reservations that haven't been checked in 1 hour before"""
        now = datetime.utcnow()
        today = now.date()

        # Get all pending reservations for today
        # If current time is past 7:00 AM and reservation is still pending, expire it
        cutoff_time = datetime.combine(today, datetime.min.time()) + timedelta(hours=7)

        if now >= cutoff_time:
            result = self.collection.update_many(
                {
                    "date": {
                        "$gte": datetime.combine(today, datetime.min.time()),
                        "$lt": datetime.combine(today, datetime.max.time())
                    },
                    "status": "pending"
                },
                {
                    "$set": {
                        "status": "expired",
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            return result.modified_count

        return 0

    def get_available_resources(self, resource_type, date):
        """Get available resources for a specific date"""
        # Get all reserved resource IDs for the date
        reserved = self.collection.find({
            "resource_type": resource_type,
            "date": date,
            "status": {"$in": ["pending", "confirmed"]}
        }, {"resource_id": 1})

        reserved_ids = [r['resource_id'] for r in reserved]
        return reserved_ids
