from datetime import datetime
from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status

from models.schemas import NoticeCreate, NoticeOut
from auth.deps import get_current_user, require_role
from database.db import notices_collection, users_collection, notifications_collection
from utils.helpers import doc_to_out, to_object_id
from ai import ocr, summarizer, categorizer
from realtime.manager import notify_users

router = APIRouter(prefix="/api/notices", tags=["Notices"])


async def _process_and_store(title: str, raw_text: str, uploader_id: str,
                              department: Optional[str], semester: Optional[int],
                              deadline: Optional[datetime], attachments: List[str]):
    """
    Shared pipeline for both manual and file-upload notice creation:
    categorize -> extract structured fields -> summarize -> persist ->
    fan out real-time notifications to eligible students.
    """
    category = categorizer.categorize(raw_text)
    fields = categorizer.extract_fields(raw_text)
    summary = summarizer.summarize(raw_text)

    doc = {
        "title": title,
        "description": raw_text,
        "summary": summary,
        "category": category,
        "department": department,
        "semester": semester,
        "deadline": deadline,
        "venue": fields.get("venue"),
        "eligibility": fields.get("eligibility"),
        "actionRequired": fields.get("actionRequired"),
        "uploadedBy": uploader_id,
        "uploadDate": datetime.utcnow(),
        "attachments": attachments,
        "views": 0,
    }
    result = await notices_collection.insert_one(doc)
    doc["_id"] = result.inserted_id

    # Determine eligible students: same department (or notice has no dept
    # restriction) and same semester (or no semester restriction)
    query = {"role": "student"}
    if department:
        query["department"] = department
    if semester:
        query["semester"] = semester

    eligible_ids = [str(u["_id"]) async for u in users_collection.find(query, {"_id": 1})]

    if eligible_ids:
        notif_docs = [
            {
                "userId": uid,
                "message": f"New {category} notice: {title}",
                "noticeId": str(doc["_id"]),
                "isRead": False,
                "createdAt": datetime.utcnow(),
            }
            for uid in eligible_ids
        ]
        await notifications_collection.insert_many(notif_docs)
        await notify_users(eligible_ids, {
            "message": f"New {category} notice: {title}",
            "noticeId": str(doc["_id"]),
            "category": category,
        })

    return doc


@router.post("", response_model=NoticeOut, status_code=status.HTTP_201_CREATED)
async def create_notice(payload: NoticeCreate, user: dict = Depends(require_role("faculty", "admin"))):
    doc = await _process_and_store(
        title=payload.title,
        raw_text=payload.description,
        uploader_id=str(user["_id"]),
        department=payload.department,
        semester=payload.semester,
        deadline=payload.deadline,
        attachments=[],
    )
    return NoticeOut(**doc_to_out(doc))


@router.post("/upload", response_model=NoticeOut, status_code=status.HTTP_201_CREATED)
async def upload_notice(
    title: str = Form(...),
    department: Optional[str] = Form(None),
    semester: Optional[int] = Form(None),
    file: UploadFile = File(...),
    user: dict = Depends(require_role("faculty", "admin")),
):
    """Faculty uploads a PDF/DOCX/image; we OCR + AI-process it end to end."""
    file_bytes = await file.read()
    try:
        raw_text = ocr.extract_text(file.filename, file_bytes)
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))

    if not raw_text.strip():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY,
                             "Could not extract any text from this file")

    doc = await _process_and_store(
        title=title,
        raw_text=raw_text,
        uploader_id=str(user["_id"]),
        department=department,
        semester=semester,
        deadline=None,
        attachments=[file.filename],
    )
    return NoticeOut(**doc_to_out(doc))


@router.get("/feed", response_model=List[NoticeOut])
async def personalized_feed(user: dict = Depends(get_current_user)):
    """
    Each student's feed = notices with no department restriction, OR their
    department, AND (no semester restriction OR their semester). Sorted
    newest first. This is the "Student A sees AI events, Student B sees
    Robotics" behavior from the spec.
    """
    query = {
        "$and": [
            {"$or": [{"department": None}, {"department": user.get("department")}]},
            {"$or": [{"semester": None}, {"semester": user.get("semester")}]},
        ]
    }
    cursor = notices_collection.find(query).sort("uploadDate", -1).limit(50)
    return [NoticeOut(**doc_to_out(n)) async for n in cursor]


@router.get("", response_model=List[NoticeOut])
async def list_notices(category: Optional[str] = None, department: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    if department:
        query["department"] = department
    cursor = notices_collection.find(query).sort("uploadDate", -1)
    return [NoticeOut(**doc_to_out(n)) async for n in cursor]


@router.get("/{notice_id}", response_model=NoticeOut)
async def get_notice(notice_id: str):
    notice = await notices_collection.find_one({"_id": to_object_id(notice_id)})
    if not notice:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notice not found")
    await notices_collection.update_one({"_id": notice["_id"]}, {"$inc": {"views": 1}})
    return NoticeOut(**doc_to_out(notice))


@router.put("/{notice_id}", response_model=NoticeOut)
async def update_notice(notice_id: str, payload: NoticeCreate,
                         user: dict = Depends(require_role("faculty", "admin"))):
    notice = await notices_collection.find_one({"_id": to_object_id(notice_id)})
    if not notice:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notice not found")
    if user["role"] == "faculty" and notice["uploadedBy"] != str(user["_id"]):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only edit notices you created")

    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    await notices_collection.update_one({"_id": notice["_id"]}, {"$set": update_data})
    updated = await notices_collection.find_one({"_id": notice["_id"]})
    return NoticeOut(**doc_to_out(updated))


@router.delete("/{notice_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_notice(notice_id: str, user: dict = Depends(require_role("faculty", "admin"))):
    notice = await notices_collection.find_one({"_id": to_object_id(notice_id)})
    if not notice:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notice not found")
    if user["role"] == "faculty" and notice["uploadedBy"] != str(user["_id"]):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only delete notices you created")
    await notices_collection.delete_one({"_id": notice["_id"]})
