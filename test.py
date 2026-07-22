import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv('c:\\Dev-Cpp\\stubble exchange platform\\.env')
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

listings = [{'id': 'STB-1234', 'title': 'Rice Stubble — 700kg', 'cropType': 'rice', 'quantity': 700, 'unit': 'kg', 'harvestDate': '2026-06-18', 'daysLeftToSow': 15, 'price': 3.5, 'distance': 0, 'location': 'Mohanlalganj, Lucknow, Uttar Pradesh'}]

prompt = '''
Buyer Specific Requirements for this Request:
- Quantity Needed: 700
- Required By Date: 2026-06-18
- Factory/Mill Location: Mohanlalganj, Lucknow, Uttar Pradesh
- Requested Crop Type: Rice

CRITICAL CONDITIONS TO MATCH:
1. Quantity: The listing's available quantity MUST be greater than or equal to the buyer's requested quantity.
2. Timeline: The buyer's "Required By Date" MUST be on or after the listing's Harvest Date AND on or before its deadline (Harvest Date + Days Left to Sow).
3. Location: The recommendations MUST be ranked strictly from nearest to farthest based on geographic proximity or distance to the buyer's factory.
4. Crop Type: The listing's crop type MUST match the buyer's "Requested Crop Type". If the buyer requested "Both", then both Wheat and Rice listings are acceptable.

Evaluate listings carefully based on these exact specific requirements.

Available Listings:
'''

for i, l in enumerate(listings):
    prompt += f"\n[{i}] ID: {l.get('id')}, Title: {l.get('title')}, Crop: {l.get('cropType')}, Quantity: {l.get('quantity', 'Unknown')} {l.get('unit', 'kg')}, Harvest Date: {l.get('harvestDate', 'Unknown')}, Days Left To Sow: {l.get('daysLeftToSow', 'Unknown')}, Location: {l.get('location', 'Unknown')}, Price: {l.get('price')}/kg, Distance: {l.get('distance', 'Unknown')} km"

prompt += '''

Based on the buyer's industry, distance, and crop type, select the top 3 most relevant listings.
Respond ONLY with a valid JSON array of objects, containing 'id' and 'reason'.
'''

try:
    model = genai.GenerativeModel('gemini-3.5-flash')
    response = model.generate_content(prompt)
    print('RAW RESPONSE:', response.text)
except Exception as e:
    print('ERROR:', e)
