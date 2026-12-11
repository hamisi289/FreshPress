# fix_db.py
import sqlite3

# Connect to the database
conn = sqlite3.connect('freshpress.db')
cursor = conn.cursor()

# Check if is_admin column exists
cursor.execute("PRAGMA table_info(users)")
columns = [column[1] for column in cursor.fetchall()]

if 'is_admin' not in columns:
    print("Adding is_admin column...")
    cursor.execute("ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT 0")
    conn.commit()
    print("✅ is_admin column added successfully!")
else:
    print("✅ is_admin column already exists")

# Verify column was added
cursor.execute("PRAGMA table_info(users)")
columns = [column[1] for column in cursor.fetchall()]
print(f"Current columns: {columns}")

conn.close()