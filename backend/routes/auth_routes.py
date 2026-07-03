from fastapi import APIRouter, HTTPException, status
from pymongo.errors import DuplicateKeyError

from models.schemas import UserCreate, UserLogin, Token, UserOut
from auth.security import hash_password, verify_password, create_access_token
from database.db import users_collection
from utils.helpers import doc_to_out

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate):
    doc = payload.model_dump()
    doc["password"] = hash_password(doc.pop("password"))
    doc["clubs"] = []
    doc["savedNotices"] = []

    try:
        result = await users_collection.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")

    doc["_id"] = result.inserted_id
    token = create_access_token(str(result.inserted_id), doc["role"])
    return Token(access_token=token, user=UserOut(**doc_to_out(doc)))


@router.post("/login", response_model=Token)
async def login(payload: UserLogin):
    user = await users_collection.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["password"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    token = create_access_token(str(user["_id"]), user["role"])
    return Token(access_token=token, user=UserOut(**doc_to_out(user)))
