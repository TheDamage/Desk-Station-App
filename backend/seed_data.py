"""
Script para poblar la base de datos con datos de ejemplo
Ejecutar: python seed_data.py
"""

from pymongo import MongoClient
from config import Config
from datetime import datetime

def seed_database():
    # Connect to MongoDB
    client = MongoClient(Config.MONGODB_URI)
    db = client[Config.DATABASE_NAME]

    print("=== Poblando base de datos con datos de ejemplo ===\n")

    # Create desks
    print("Creando escritorios...")
    desks = [
        {
            "number": "1",
            "description": "Escritorio cerca de ventana",
            "peripherals": {
                "monitors": "2",
                "keyboard": "Mecánico inalámbrico",
                "mouse": "Inalámbrico ergonómico",
                "other": "USB-C dock, webcam HD"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "2",
            "description": "Escritorio con vista al jardín",
            "peripherals": {
                "monitors": "1",
                "keyboard": "Estándar",
                "mouse": "Inalámbrico",
                "other": "Auriculares con micrófono"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "3",
            "description": "Estación de trabajo premium",
            "peripherals": {
                "monitors": "3",
                "keyboard": "Mecánico RGB",
                "mouse": "Gaming inalámbrico",
                "other": "USB-C dock, luz LED, soporte para laptop"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "4",
            "description": "Escritorio estándar",
            "peripherals": {
                "monitors": "2",
                "keyboard": "Inalámbrico",
                "mouse": "Inalámbrico",
                "other": "Docking station"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "5",
            "description": "Zona silenciosa",
            "peripherals": {
                "monitors": "2",
                "keyboard": "Silencioso",
                "mouse": "Inalámbrico silencioso",
                "other": "Auriculares cancelación ruido"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]

    # Clear existing desks
    db.desks.delete_many({})
    db.desks.insert_many(desks)
    print(f"✓ {len(desks)} escritorios creados")

    # Create parking spots
    print("Creando estacionamientos...")
    parkings = [
        {
            "number": "A1",
            "description": "Techado, cerca de entrada principal",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "A2",
            "description": "Techado",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "A3",
            "description": "Techado",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "B1",
            "description": "Descubierto",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "B2",
            "description": "Descubierto",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "B3",
            "description": "Descubierto",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "C1",
            "description": "Para vehículos eléctricos con cargador",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "number": "C2",
            "description": "Para vehículos eléctricos con cargador",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]

    # Clear existing parkings
    db.parkings.delete_many({})
    db.parkings.insert_many(parkings)
    print(f"✓ {len(parkings)} estacionamientos creados")

    print("\n✓ Base de datos poblada exitosamente!")
    print(f"  - {len(desks)} escritorios")
    print(f"  - {len(parkings)} estacionamientos")

    client.close()

if __name__ == '__main__':
    try:
        seed_database()
    except Exception as e:
        print(f"\nError: {e}")
