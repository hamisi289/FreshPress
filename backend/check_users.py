import sqlite3
conn = sqlite3.connect('freshpress.db')
cursor = conn.cursor()
cursor.execute("SELECT id, name, email, phone, is_admin, created_at FROM users")
rows = cursor.fetchall()
for row in rows:
    print(f"ID: {row[0]}, Name: {row[1]}, Email: {row[2]}, Phone: {row[3]}, IsAdmin: {row[4]}, Created: {row[5]}")
if not rows:
    print("No users found")
conn.close()