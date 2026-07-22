# 🌾 Stubble Exchange Platform

An intelligent, AI-powered marketplace designed to solve the crop residue burning crisis by directly connecting farmers with industrial buyers and logistics partners.

## 🌟 Key Features

* **AI-Powered Recommendation Engine:** Uses Gemini AI and Haversine geographic mathematics to instantly match buyers with the perfect farmer listings based on real-world distance, crop type, and urgency.
* **ML Yield Predictor:** Integrated Machine Learning model to accurately predict stubble yield (in Tonnes) based on contracted area and harvest methodology.
* **Dynamic Dashboards:** Dedicated, tailor-made portal views for Farmers, Buyers, Transporters, and Administrators.
* **Real-time Geolocation:** Live geocoding for precise "Distance to plant" measurements using Nominatim.

---

## 🏗 Architecture & Tech Stack

* **Frontend:** React, Vite, Tailwind CSS, Framer Motion for micro-animations, Lucide React (Icons).
* **Backend:** Python, FastAPI, Uvicorn.
* **AI & Machine Learning:** Google Generative AI (Gemini), Scikit-Learn (TensorFlow backend support), Geopy.

### System Architecture Diagram

```mermaid
graph TD
    UI[React Frontend UI] <--> |REST API| API[FastAPI Backend]
    API <--> ML[Scikit-Learn ML Predictor]
    API <--> AI[Gemini Recommendation Engine]
    API <--> GEO[Geopy Geocoding Service]
    
    subgraph Users
        F[Farmer] --> UI
        B[Buyer] --> UI
        T[Transporter] --> UI
        A[Admin] --> UI
    end
```

### Core Transaction Workflow

```mermaid
sequenceDiagram
    participant Farmer
    participant Platform
    participant Backend
    participant Buyer
    
    Farmer->>Platform: List Crop Residue (Location, Qty, Crop)
    Platform->>Backend: Request Geocoding (Lat/Lng)
    Backend-->>Platform: Save Listing with Coordinates
    Buyer->>Platform: Enter Requirements & Radius
    Platform->>Backend: Calculate Haversine Distances
    Backend->>Backend: Filter by Radius & Specs
    Backend->>Backend: Prompt AI Model for Match Ranking
    Backend-->>Buyer: Display Recommended Listings
    Buyer->>Platform: Purchase Stubble
    Platform-->>Farmer: Notify Sale & Update Dashboard
```

---

## 🚀 Getting Started

Follow these steps to run the complete environment locally on your system.

### 1. Start the Backend (Python/FastAPI)

Open a terminal and navigate to the backend directory:
```bash
cd backend

# Install necessary Python dependencies
pip install fastapi uvicorn geopy google-generativeai scikit-learn numpy

# Start the API server
uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend (React/Vite)

Open a new terminal in the project root directory:
```bash
# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```

Navigate to the local URL provided by Vite (usually `http://localhost:5173`) in your browser to view the application.
