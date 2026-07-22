from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from dependencies import get_current_user
import os
from dotenv import load_dotenv
import time
import math
import google.generativeai as genai
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
import joblib
import numpy as np

load_dotenv()

app = FastAPI(title="Stubble Exchange API")

# Configure CORS
origins = [
    "http://localhost:5173", # Vite dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Initialize Geocoder
geolocator = Nominatim(user_agent="stubble_exchange_app")

# Initialize ML Model
ml_model = None
scaler_X = None
scaler_y = None
try:
    import tensorflow as tf
    import os
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    MODEL_PATH = os.path.join(BASE_DIR, 'stubble_predictor.keras')
    SCALER_X_PATH = os.path.join(BASE_DIR, 'scaler_X.pkl')
    SCALER_Y_PATH = os.path.join(BASE_DIR, 'scaler_y.pkl')
    
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_X_PATH):
        ml_model = tf.keras.models.load_model(MODEL_PATH)
        scaler_X = joblib.load(SCALER_X_PATH)
        scaler_y = joblib.load(SCALER_Y_PATH)
        print("ML Model loaded successfully.")
except Exception as e:
    print("Warning: Could not load ML model or scalers. Using mock predictions.", e)


class GeocodeRequest(BaseModel):
    location: str

class BuyerProfile(BaseModel):
    name: str
    organization: Optional[str] = None
    industry: Optional[str] = None
    location: str
    lat: Optional[float] = None
    lng: Optional[float] = None

class BuyerRequirements(BaseModel):
    quantity: str
    date: str
    location: str
    cropType: str
    lat: Optional[float] = None
    lng: Optional[float] = None

class RecommendationRequest(BaseModel):
    buyer: BuyerProfile
    listings: List[Dict[str, Any]]
    requirements: Optional[BuyerRequirements] = None

def calculate_haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great circle distance in kilometers between two points 
    on the earth (specified in decimal degrees).
    """
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return 0
        
    # convert decimal degrees to radians 
    lon1, lat1, lon2, lat2 = map(math.radians, [lon1, lat1, lon2, lat2])

    # haversine formula 
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a)) 
    r = 6371 # Radius of earth in kilometers.
    return c * r

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/users/me")
def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}

@app.post("/api/geocode")
def geocode_location(req: GeocodeRequest):
    """
    Geocodes a location string using Nominatim. 
    Frontend should debounce calls to this endpoint.
    Backend throttling is implemented for safety.
    """
    try:
        # Throttle to respect Nominatim's 1 req/sec limit
        time.sleep(1.1) 
        
        location = geolocator.geocode(req.location)
        if location:
            return {"lat": location.latitude, "lng": location.longitude}
        else:
            raise HTTPException(status_code=404, detail="Location not found")
    except (GeocoderTimedOut, GeocoderServiceError) as e:
        raise HTTPException(status_code=503, detail="Geocoding service unavailable")

@app.post("/api/recommendations")
def get_recommendations(req: RecommendationRequest):
    """
    Returns AI recommendations using Gemini based on buyer's industry, 
    and updates listings with real Haversine distances.
    """
    buyer = req.buyer
    listings = req.listings
    requirements = req.requirements
    
    # Determine the location to use for distance calculation
    calc_lat = requirements.lat if requirements and requirements.lat else buyer.lat
    calc_lng = requirements.lng if requirements and requirements.lng else buyer.lng
    
    # 1. Update all listings with real distance
    updated_listings = []
    for l in listings:
        l_lat = l.get("lat")
        l_lng = l.get("lng")
        
        # On-the-fly geocoding if frontend failed to provide coordinates
        if (not l_lat or not l_lng) and l.get("location"):
            try:
                time.sleep(1.1)
                loc = geolocator.geocode(l.get("location"))
                if loc:
                    l_lat = loc.latitude
                    l_lng = loc.longitude
                    l["lat"] = l_lat
                    l["lng"] = l_lng
            except:
                pass
                
        if calc_lat and calc_lng and l_lat and l_lng:
            real_distance = calculate_haversine_distance(calc_lat, calc_lng, l_lat, l_lng)
            l["distance"] = round(real_distance)
        
        updated_listings.append(l)
    
    # 2. Prepare Gemini Prompt
    if not GEMINI_API_KEY:
        return {
            "error": "Gemini API key not configured",
            "listings": updated_listings,
            "recommendations": []
        }
        
    prompt = f"""
    You are an AI recommendation engine for an agricultural marketplace called Stubble Exchange.
    A buyer is looking for stubble/biomass.
    
    Buyer Profile:
    - Industry: {buyer.industry}
    - Organization: {buyer.organization}
    - Profile Location: {buyer.location}
    """
    
    if requirements:
        prompt += f"""
    Buyer Specific Requirements for this Request:
    - Quantity Needed: {requirements.quantity}
    - Required By Date: {requirements.date}
    - Factory/Mill Location: {requirements.location}
    - Requested Crop Type: {requirements.cropType}
    
    CRITICAL CONDITIONS TO MATCH:
    1. Quantity: The listing's available quantity MUST be greater than or equal to the buyer's requested quantity.
    2. Timeline: The buyer's "Required By Date" MUST be between the listing's Harvest Date and its Deadline Date, inclusive. Even if the dates are the exact same day, it is a valid match!
    3. Location: The recommendations MUST be ranked strictly from nearest to farthest based on geographic proximity or distance to the buyer's factory.
    4. Crop Type: The listing's crop type MUST match the buyer's "Requested Crop Type" (ignore case, e.g. 'Rice' matches 'rice'). If the buyer requested "Both", then both Wheat and Rice listings are acceptable.
    
    Evaluate listings carefully based on these exact specific requirements.
    """
    
    import datetime
    
    prompt += """
    Available Listings:
    """
    
    valid_listings = []
    for l in updated_listings:
        if l.get("status") in ["sold", "deleted"]:
            continue
        valid_listings.append(l)
    
    for i, l in enumerate(valid_listings):
        prompt += f"\n[{i}] ID: {l.get('id')}, Title: {l.get('title')}, Crop: {l.get('cropType')}, Quantity: {l.get('quantity', 'Unknown')} {l.get('unit', 'kg')}, Harvest Date: {l.get('harvestDate', 'Unknown')}, Deadline Date: {l.get('availableUntilDate', 'Unknown')}, Location: {l.get('location', 'Unknown')}, Price: {l.get('price')}/kg, Distance: {l.get('distance', 'Unknown')} km"
        
    prompt += """
    
    Based on the buyer's industry, distance, and crop type, select the top 3 most relevant listings.
    Respond ONLY with a valid JSON array of objects, containing 'id' and 'reason'.
    Example format:
    [
      {"id": "STB-1001", "reason": "Short personalized reason why this is good for their industry."},
      {"id": "STB-1002", "reason": "Another reason."}
    ]
    """
    
    try:
        model = genai.GenerativeModel("gemini-3.5-flash")
        response = model.generate_content(prompt)
        
        # Parse the JSON response
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
            
        import json
        recommendations = json.loads(text.strip())
        
        return {
            "listings": updated_listings,
            "recommendations": recommendations
        }
    except Exception as e:
        print("Gemini Error:", e)
        
        import re
        # Fallback heuristic if AI fails (e.g. rate limit)
        fallback_results = []
        for l in updated_listings:
            try:
                # Check quantity
                l_qty_str = str(l.get("quantity", "0"))
                req_qty_str = str(requirements.quantity) if requirements and requirements.quantity else "0"
                
                l_qty_match = re.search(r'[\d\.]+', l_qty_str)
                req_qty_match = re.search(r'[\d\.]+', req_qty_str)
                
                l_qty = float(l_qty_match.group()) if l_qty_match else 0
                req_qty = float(req_qty_match.group()) if req_qty_match else 0
                
                if l_qty < req_qty:
                    continue
                    
                # Check crop type
                if requirements and requirements.cropType and requirements.cropType.lower() != "both":
                    l_crop = str(l.get("cropType", "")).lower()
                    r_crop = requirements.cropType.lower()
                    if l_crop != r_crop:
                        continue
                        
                l["aiReason"] = "Matched via standard fallback filters (AI service temporarily busy)."
                fallback_results.append(l)
            except:
                pass
                
        return {
            "error": "Failed to get AI recommendations, showing fallback results.",
            "listings": updated_listings,
            "recommendations": fallback_results
        }

class PredictionRequest(BaseModel):
    district: str
    crop: str
    contracted_area: float
    harvest_method: str
    procurement_radius: float

@app.post("/api/predict-stubble")
def predict_stubble(req: PredictionRequest):
    """
    Predicts stubble/yield using the provided ML model.
    Falls back to a mock calculation if the environment does not support TensorFlow.
    """
    if ml_model and scaler_X and scaler_y:
        try:
            # Map the new fields to 3 numeric inputs to satisfy the scaler
            harvest_num = 1.0 if req.harvest_method.lower() == 'combine harvester' else 0.0
            X = np.array([[req.contracted_area, harvest_num, req.procurement_radius]])
            X_scaled = scaler_X.transform(X)
            pred_scaled = ml_model.predict(X_scaled, verbose=0)
            pred = scaler_y.inverse_transform(pred_scaled)
            return {"prediction": float(pred[0][0])}
        except Exception as e:
            print("Prediction error:", e)
            
            # Fallback heuristic using the new fields
            factor = 1.2 if req.crop.lower() == 'wheat' else 1.5
            harvest_multiplier = 0.8 if req.harvest_method.lower() == 'manual cut' else 1.0
            mock_pred = req.contracted_area * 10 * factor * harvest_multiplier
            return {"error": str(e), "prediction": mock_pred, "mock": True}
    else:
        # Mock prediction fallback
        factor = 1.2 if req.crop.lower() == 'wheat' else 1.5
        harvest_multiplier = 0.8 if req.harvest_method.lower() == 'manual cut' else 1.0
        mock_pred = req.contracted_area * 10 * factor * harvest_multiplier
        return {"prediction": mock_pred, "mock": True}

