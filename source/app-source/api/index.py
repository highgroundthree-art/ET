# Vercel entry point: serves the FastAPI backend at /api/* on the same address as the web app.
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

from server import app  # noqa: E402,F401
