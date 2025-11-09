"""
Script para crear el primer usuario administrador
Ejecutar: python init_admin.py
"""

from pymongo import MongoClient
from config import Config
import bcrypt
import sys

def create_admin():
    # Connect to MongoDB
    client = MongoClient(Config.MONGODB_URI)
    db = client[Config.DATABASE_NAME]

    # Get admin credentials
    print("=== Crear Usuario Administrador ===\n")
    email = input("Email: ")
    name = input("Nombre: ")
    password = input("Contraseña: ")

    # Check if user already exists
    existing_user = db.users.find_one({"email": email})
    if existing_user:
        print(f"\nError: El usuario con email '{email}' ya existe.")
        sys.exit(1)

    # Hash password
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    # Create admin user
    from datetime import datetime
    user = {
        "email": email,
        "password": hashed_password,
        "name": name,
        "role": "admin",
        "created_at": datetime.utcnow()
    }

    result = db.users.insert_one(user)

    print(f"\n✓ Usuario administrador creado exitosamente!")
    print(f"  Email: {email}")
    print(f"  Nombre: {name}")
    print(f"  ID: {result.inserted_id}")

    client.close()

if __name__ == '__main__':
    try:
        create_admin()
    except KeyboardInterrupt:
        print("\n\nOperación cancelada.")
        sys.exit(0)
    except Exception as e:
        print(f"\nError: {e}")
        sys.exit(1)
