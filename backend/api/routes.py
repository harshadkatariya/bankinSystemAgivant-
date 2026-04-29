from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from typing import List
import uuid
import os
import shutil
import logging
from database.db import database
from services.ocr_service import perform_ocr
from services.ai_service import extract_names
from services.scoring_service import calculate_confidence
from services.summary_service import generate_summary

router = APIRouter()
logger = logging.getLogger(__name__)

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@router.post("/request")
async def create_request(
    customerId: str = Form(...),
    oldName: str = Form(...),
    newName: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        # Save file locally
        file_id = str(uuid.uuid4())
        file_ext = os.path.splitext(file.filename)[1]
        file_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_ext}")
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        logger.info(f"[POST /api/request] Received request for Customer: {customerId}")
        
        # OCR
        ocr_text = await perform_ocr(file_path)
        
        # AI Extract
        extracted = await extract_names(ocr_text)
        ext_old = extracted.get("extractedOldName", "Unknown")
        ext_new = extracted.get("extractedNewName", "Unknown")
        
        # Score
        confidence = calculate_confidence(oldName, newName, ext_old, ext_new)
        
        # Summary
        summary = generate_summary(confidence, oldName, newName, ext_old, ext_new)
        
        # Save to DB
        request_id = str(uuid.uuid4())
        query = """
            INSERT INTO pending_requests 
            (id, customer_id, old_name, new_name, extracted_old_name, extracted_new_name, confidence_score, summary, file_path)
            VALUES (:id, :customer_id, :old_name, :new_name, :ext_old, :ext_new, :confidence, :summary, :file_path)
            RETURNING *
        """
        values = {
            "id": request_id,
            "customer_id": customerId,
            "old_name": oldName,
            "new_name": newName,
            "ext_old": ext_old,
            "ext_new": ext_new,
            "confidence": confidence,
            "summary": summary,
            "file_path": file_path
        }
        
        result = await database.fetch_one(query=query, values=values)
        
        logger.info(f"[POST /api/request] Success. ID: {request_id}")
        return result

    except Exception as e:
        logger.error(f"[POST /api/request] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/pending")
async def get_pending_requests():
    try:
        logger.info("[GET /api/pending] Fetching pending requests")
        query = "SELECT * FROM pending_requests WHERE status = 'AI_VERIFIED_PENDING_HUMAN' ORDER BY created_at DESC"
        return await database.fetch_all(query=query)
    except Exception as e:
        logger.error(f"[GET /api/pending] Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/approve/{request_id}")
async def approve_request(request_id: str):
    try:
        logger.info(f"[POST /api/approve/{request_id}] Approving request")
        query = "UPDATE pending_requests SET status = 'APPROVED' WHERE id = :id RETURNING *"
        result = await database.fetch_one(query=query, values={"id": request_id})
        
        if not result:
            raise HTTPException(status_code=404, detail="Request not found")
            
        logger.info(f"[SYSTEM SIMULATION] RPS Update Triggered: Name updated for Customer {result['customer_id']} to {result['new_name']}")
        return {"message": "Approved successfully", "data": result}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[POST /api/approve/{request_id}] Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/reject/{request_id}")
async def reject_request(request_id: str):
    try:
        logger.info(f"[POST /api/reject/{request_id}] Rejecting request")
        query = "UPDATE pending_requests SET status = 'REJECTED' WHERE id = :id RETURNING *"
        result = await database.fetch_one(query=query, values={"id": request_id})
        
        if not result:
            raise HTTPException(status_code=404, detail="Request not found")
            
        return {"message": "Rejected successfully", "data": result}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[POST /api/reject/{request_id}] Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
