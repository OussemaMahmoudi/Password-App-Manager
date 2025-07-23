import sqlite3
from config import Config

def clear_all_data():
    conn = sqlite3.connect(Config.DATABASE)
    cur = conn.cursor()

    # Vider les tables users et passwords
    cur.execute("DELETE FROM passwords")
    cur.execute("DELETE FROM users")

    conn.commit()
    conn.close()
    print("✅ Toutes les données ont été supprimées des tables 'users' et 'passwords'.")

clear_all_data()