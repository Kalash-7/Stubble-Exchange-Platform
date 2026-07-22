import re

path = 'src/data/mockData.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the specific dictionary
content = re.sub(r'\{\s*status:\s*"Seller Confirmed"[^}]*\},?\s*', '', content)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Done")
