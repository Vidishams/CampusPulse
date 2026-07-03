from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from models.schemas import UserOut, UserUpdate
from auth.deps import get_current_user, require_role
from database.db import users_collection
from utils.helpers import doc_to_out, to_object_id

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserOut)
async def get_my_profile(user: dict = Depends(get_current_user)):
    return UserOut(**doc_to_out(user))


@router.put("/me", response_model=UserOut)
async def update_my_profile(payload: UserUpdate, user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if update_data:
        await users_collection.update_one({"_id": user["_id"]}, {"$set": update_data})
    updated = await users_collection.find_one({"_id": user["_id"]})
    return UserOut(**doc_to_out(updated))


@router.get("", response_model=List[UserOut])
async def list_users(role: str = None, admin: dict = Depends(require_role("admin"))):
    query = {"role": role} if role else {}
    cursor = users_collection.find(query)
    return [UserOut(**doc_to_out(u)) async for u in cursor]


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(user_id: str, admin: dict = Depends(require_role("admin"))):
    result = await users_collection.delete_one({"_id": to_object_id(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
