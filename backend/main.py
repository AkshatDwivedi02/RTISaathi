from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import io

from services.department_mapper import map_department
from services.ai_service import generate_rti as generate_rti_text
from services.pdf_generator import generate_pdf

app = FastAPI(title="RTISaathi API", version="1.0.0")

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response Models ──────────────────────────────────

class GenerateRTIRequest(BaseModel):
    complaint: str
    language: str = "English"
    name: str


class GenerateRTIResponse(BaseModel):
    department: str
    rti_text: str
    confidence: str


class DownloadPDFRequest(BaseModel):
    rti_text: str
    department: str
    name: str


# ── Routes ─────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"message": "RTISaathi API is running"}


@app.post("/api/generate-rti", response_model=GenerateRTIResponse)
async def generate_rti_endpoint(req: GenerateRTIRequest):
    """
    1. Map complaint to correct government department
    2. Generate RTI application using Gemini AI
    3. Return department, RTI text, and confidence score
    """
    # Step 1: Department mapping
    dept_result = map_department(req.complaint)

    # Step 2: AI-powered RTI generation
    rti_text = generate_rti_text(
        complaint=req.complaint,
        department=dept_result["full_name"],
        name=req.name,
        language=req.language,
    )

    return GenerateRTIResponse(
        department=dept_result["full_name"],
        rti_text=rti_text,
        confidence=dept_result["confidence"],
    )


@app.post("/api/download-pdf")
async def download_pdf_endpoint(req: DownloadPDFRequest):
    """Generate and return a downloadable PDF of the RTI application."""
    pdf_bytes = generate_pdf(
        rti_text=req.rti_text,
        department=req.department,
        name=req.name,
    )

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=RTI_Application.pdf"},
    )
