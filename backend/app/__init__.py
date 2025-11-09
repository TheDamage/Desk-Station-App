from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from config import Config
from apscheduler.schedulers.background import BackgroundScheduler

db = None
scheduler = BackgroundScheduler()

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS
    CORS(app)

    # Initialize MongoDB
    global db
    client = MongoClient(app.config['MONGODB_URI'])
    db = client[app.config['DATABASE_NAME']]

    # Register routes
    from app.routes import auth, desks, parkings, reservations, admin

    app.register_blueprint(auth.bp)
    app.register_blueprint(desks.bp)
    app.register_blueprint(parkings.bp)
    app.register_blueprint(reservations.bp)
    app.register_blueprint(admin.bp)

    # Start scheduler for auto-release reservations
    from app.utils.scheduler import start_reservation_checker
    start_reservation_checker(scheduler, db)
    scheduler.start()

    return app
