from app.models.reservation import Reservation

def check_and_expire_reservations(db):
    """Check and expire reservations that haven't been checked in"""
    reservation_model = Reservation(db)
    expired_count = reservation_model.expire_pending_reservations()
    if expired_count > 0:
        print(f"Expired {expired_count} reservations")

def start_reservation_checker(scheduler, db):
    """Start the scheduler to check reservations every 10 minutes"""
    scheduler.add_job(
        func=lambda: check_and_expire_reservations(db),
        trigger="interval",
        minutes=10,
        id='check_reservations',
        name='Check and expire pending reservations',
        replace_existing=True
    )
    print("Reservation checker started")
