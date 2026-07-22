from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client, Client
import os
from dotenv import load_dotenv

# Load env variables (assuming the FastAPI app runs in the parent directory context or has its own .env)
# The .env is in the root directory in our case.
load_dotenv(dotenv_path="../.env")

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("VITE_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("Supabase credentials not found in environment")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
security = HTTPBearer()

async def get_current_user():
    """
    Returns a mock user since authentication is disabled.
    """
    return {
        "id": "00000000-0000-0000-0000-000000000000",
        "role": "admin",
        "email": "guest@example.com"
    }
