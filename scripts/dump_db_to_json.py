import sqlite3
import json

conn = sqlite3.connect('backend/neptune_core.db')
cursor = conn.cursor()

data = {'missions': [], 'algorithms': [], 'crew': []}

for table in data.keys():
    cursor.execute(f"SELECT raw_json FROM {table}")
    for row in cursor.fetchall():
        data[table].append(json.loads(row[0]))

with open('backend/neptune_core.json', 'w') as f:
    json.dump(data, f, indent=2)

print("Dumped to JSON!")
