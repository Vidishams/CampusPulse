"""
Pydantic schemas for every collection.

Split into *Create* (what the client sends), *InDB* (what's stored, incl.
server-generated fields) and *Out* (what we return -- never leaks the
password hash) so we don't accidentally serialize sensitive fields back
to the client.
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class Role(str, Enum):
    student = "student"
    faculty = "faculty"
    admin = "admin"


class Category(str, Enum):
    placement = "Placement"
    exam = "Exam"
    workshop = "Workshop"
    club = "Club"
    circular = "Circular"
    holiday = "Holiday"
    scholarship = "Scholarship"
    internship = "Internship"


# ---------- Users ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: Role = Role.student
    department: Optional[str] = None
    semester: Optional[int] = None
    interests: List[str] = []


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: Role
    department: Optional[str] = None
    semester: Optional[int] = None
    interests: List[str] = []
    clubs: List[str] = []


class UserUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[int] = None
    interests: Optional[List[str]] = None


# ---------- Notices ----------
class NoticeCreate(BaseModel):
    title: str
    description: str
    category: Optional[Category] = None
    department: Optional[str] = None  # None/"All" => visible to everyone
    semester: Optional[int] = None
    deadline: Optional[datetime] = None
    venue: Optional[str] = None
    eligibility: Optional[str] = None


class NoticeOut(BaseModel):
    id: str
    title: str
    description: str
    summary: Optional[str] = None
    category: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[int] = None
    deadline: Optional[datetime] = None
    venue: Optional[str] = None
    eligibility: Optional[str] = None
    actionRequired: Optional[str] = None
    uploadedBy: str
    uploadDate: datetime
    attachments: List[str] = []


# ---------- Events ----------
class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    venue: str
    department: Optional[str] = None
    registrationLink: Optional[str] = None
    date: datetime
    tags: List[str] = []


class EventOut(EventCreate):
    id: str
    createdBy: str


# ---------- Bookmarks ----------
class BookmarkCreate(BaseModel):
    noticeId: str


# ---------- Notifications ----------
class NotificationOut(BaseModel):
    id: str
    userId: str
    message: str
    noticeId: Optional[str] = None
    isRead: bool = False
    createdAt: datetime


# ---------- Chat (AI Assistant) ----------
class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources: List[str] = []


# ---------- Clubs ----------
class ClubCreate(BaseModel):
    name: str
    description: Optional[str] = None
    facultyCoordinator: Optional[str] = None


class ClubOut(ClubCreate):
    id: str
    members: List[str] = []


# ---------- Placements ----------
class PlacementCreate(BaseModel):
    company: str
    role: Optional[str] = None
    package: Optional[str] = None
    eligibility: Optional[str] = None
    deadline: Optional[datetime] = None
    registrationLink: Optional[str] = None


class PlacementOut(PlacementCreate):
    id: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
