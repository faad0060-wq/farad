from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr


# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT
JWT_ALGORITHM = "HS256"

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),
        "type": "access",
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh",
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


# Models
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str


class PropertyIn(BaseModel):
    title: str
    description: Optional[str] = ""
    city: str
    district: Optional[str] = ""
    type: str  # villa | apartment | office | land | commercial
    purpose: str = "sale"  # sale | rent
    price: float
    area: Optional[float] = 0
    bedrooms: Optional[int] = 0
    bathrooms: Optional[int] = 0
    image: str
    images: Optional[List[str]] = []
    featured: Optional[bool] = False


class PropertyOut(PropertyIn):
    id: str
    created_at: str


class ContactIn(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    message: str


class ContactOut(ContactIn):
    id: str
    created_at: str
    read: bool = False


# App
app = FastAPI(title="ساد العقارية API")
api = APIRouter(prefix="/api")


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


# Auth endpoints
@api.post("/auth/login")
async def login(payload: LoginRequest, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="بيانات الدخول غير صحيحة")

    access = create_access_token(user["id"], user["email"])
    refresh = create_refresh_token(user["id"])
    response.set_cookie("access_token", access, httponly=True, secure=False, samesite="lax", max_age=28800, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "access_token": access,
    }


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"])


# Properties endpoints
@api.get("/properties", response_model=List[PropertyOut])
async def list_properties(
    city: Optional[str] = None,
    type: Optional[str] = None,
    purpose: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    featured: Optional[bool] = None,
    q: Optional[str] = Query(None),
):
    query = {}
    if city:
        query["city"] = city
    if type:
        query["type"] = type
    if purpose:
        query["purpose"] = purpose
    if featured is not None:
        query["featured"] = featured
    if min_price is not None or max_price is not None:
        price_q = {}
        if min_price is not None:
            price_q["$gte"] = min_price
        if max_price is not None:
            price_q["$lte"] = max_price
        query["price"] = price_q
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"city": {"$regex": q, "$options": "i"}},
            {"district": {"$regex": q, "$options": "i"}},
        ]
    docs = await db.properties.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.get("/properties/{prop_id}", response_model=PropertyOut)
async def get_property(prop_id: str):
    doc = await db.properties.find_one({"id": prop_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="العقار غير موجود")
    return doc


@api.post("/properties", response_model=PropertyOut)
async def create_property(payload: PropertyIn, _: dict = Depends(require_admin)):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.properties.insert_one(doc.copy())
    doc.pop("_id", None)
    return doc


@api.put("/properties/{prop_id}", response_model=PropertyOut)
async def update_property(prop_id: str, payload: PropertyIn, _: dict = Depends(require_admin)):
    update = payload.model_dump()
    res = await db.properties.update_one({"id": prop_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="العقار غير موجود")
    doc = await db.properties.find_one({"id": prop_id}, {"_id": 0})
    return doc


@api.delete("/properties/{prop_id}")
async def delete_property(prop_id: str, _: dict = Depends(require_admin)):
    res = await db.properties.delete_one({"id": prop_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="العقار غير موجود")
    return {"ok": True}


# Stats
@api.get("/stats")
async def stats():
    total = await db.properties.count_documents({})
    cities = await db.properties.distinct("city")
    sale = await db.properties.count_documents({"purpose": "sale"})
    rent = await db.properties.count_documents({"purpose": "rent"})
    return {
        "total_properties": total,
        "total_cities": len(cities),
        "for_sale": sale,
        "for_rent": rent,
        "happy_clients": 1200,
    }


# Contact
@api.post("/contact", response_model=ContactOut)
async def submit_contact(payload: ContactIn):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["read"] = False
    await db.contacts.insert_one(doc.copy())
    doc.pop("_id", None)
    return doc


@api.get("/contact", response_model=List[ContactOut])
async def list_contacts(_: dict = Depends(require_admin)):
    docs = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.delete("/contact/{contact_id}")
async def delete_contact(contact_id: str, _: dict = Depends(require_admin)):
    await db.contacts.delete_one({"id": contact_id})
    return {"ok": True}


@api.get("/")
async def root():
    return {"message": "ساد العقارية API", "version": "1.0"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


SEED_PROPERTIES = [
    {
        "title": "فيلا فاخرة في حي الياسمين",
        "description": "فيلا مودرن بتشطيبات راقية وحديقة خاصة ومسبح، تصميم معماري فريد بمساحات واسعة ومداخل منفصلة.",
        "city": "الرياض", "district": "حي الياسمين",
        "type": "villa", "purpose": "sale",
        "price": 3450000, "area": 620, "bedrooms": 6, "bathrooms": 7,
        "image": "https://images.unsplash.com/photo-1774685110718-c5b4fe026144?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBtb2Rlcm4lMjB2aWxsYSUyMGFyY2hpdGVjdHVyZSUyMGV4dGVyaW9yfGVufDB8fHx8MTc3ODQ1MjEzNXww&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": True,
    },
    {
        "title": "شقة بإطلالة بانورامية",
        "description": "شقة فاخرة في برج سكني مع إطلالة على الواجهة البحرية، تشطيبات إيطالية ومطبخ مجهز بالكامل.",
        "city": "جدة", "district": "كورنيش جدة",
        "type": "apartment", "purpose": "sale",
        "price": 1850000, "area": 240, "bedrooms": 4, "bathrooms": 3,
        "image": "https://images.unsplash.com/photo-1628744876490-19b035ecf9c3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBtb2Rlcm4lMjBpbnRlcmlvciUyMGRlc2lnbiUyMGxpdmluZyUyMHJvb218ZW58MHx8fHwxNzc4NDUyMTM5fDA&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": True,
    },
    {
        "title": "قصر بتصميم معماري استثنائي",
        "description": "قصر بمساحات شاسعة، مجلس رجال ونساء منفصلين، حديقة كبيرة ومسبح، موقع مميز قريب من الخدمات.",
        "city": "الرياض", "district": "حي الملقا",
        "type": "villa", "purpose": "sale",
        "price": 8200000, "area": 1100, "bedrooms": 8, "bathrooms": 9,
        "image": "https://images.unsplash.com/photo-1622015663319-e97e697503ee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBtb2Rlcm4lMjB2aWxsYSUyMGFyY2hpdGVjdHVyZSUyMGV4dGVyaW9yfGVufDB8fHx8MTc3ODQ1MjEzNXww&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": True,
    },
    {
        "title": "مكتب تجاري في الواجهة الإدارية",
        "description": "مكتب جاهز للاستخدام في برج إداري حديث، خدمات متكاملة وموقف سيارات خاص.",
        "city": "الدمام", "district": "الكورنيش",
        "type": "office", "purpose": "rent",
        "price": 95000, "area": 180, "bedrooms": 0, "bathrooms": 2,
        "image": "https://images.unsplash.com/photo-1757439402101-55d1da381e70?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBtb2Rlcm4lMjB2aWxsYSUyMGFyY2hpdGVjdHVyZSUyMGV4dGVyaW9yfGVufDB8fHx8MTc3ODQ1MjEzNXww&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": False,
    },
    {
        "title": "شقة عائلية حديثة",
        "description": "شقة بثلاث غرف نوم، تشطيب سوبر لوكس، قريبة من المدارس والخدمات الأساسية.",
        "city": "الرياض", "district": "حي النرجس",
        "type": "apartment", "purpose": "rent",
        "price": 75000, "area": 180, "bedrooms": 3, "bathrooms": 2,
        "image": "https://images.unsplash.com/photo-1672927936377-97d1be3976cd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBtb2Rlcm4lMjBpbnRlcmlvciUyMGRlc2lnbiUyMGxpdmluZyUyMHJvb218ZW58MHx8fHwxNzc4NDUyMTM5fDA&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": False,
    },
    {
        "title": "أرض استثمارية مميزة",
        "description": "أرض تجارية سكنية على شارعين، صك إلكتروني، فرصة استثمارية قوية في موقع متنامي.",
        "city": "جدة", "district": "حي الشاطئ",
        "type": "land", "purpose": "sale",
        "price": 5500000, "area": 1200, "bedrooms": 0, "bathrooms": 0,
        "image": "https://images.unsplash.com/photo-1694018359679-49465b4c0d61?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwzfHxzYXVkaSUyMGFyYWJpYSUyMHJpeWFkaCUyMG1vZGVybiUyMGFyY2hpdGVjdHVyZSUyMHNreWxpbmV8ZW58MHx8fHwxNzc4NDUyMTM1fDA&ixlib=rb-4.1.0&q=85",
        "images": [],
        "featured": False,
    },
]


async def seed_admin():
    email = os.environ["ADMIN_EMAIL"].lower()
    password = os.environ["ADMIN_PASSWORD"]
    existing = await db.users.find_one({"email": email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": email,
            "password_hash": hash_password(password),
            "name": "مدير النظام",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Admin user seeded: {email}")
    elif not verify_password(password, existing["password_hash"]):
        await db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hash_password(password)}}
        )
        logger.info(f"Admin password updated: {email}")


async def seed_properties():
    count = await db.properties.count_documents({})
    if count == 0:
        for p in SEED_PROPERTIES:
            doc = p.copy()
            doc["id"] = str(uuid.uuid4())
            doc["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.properties.insert_one(doc)
        logger.info(f"Seeded {len(SEED_PROPERTIES)} properties")


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.properties.create_index("city")
    await db.properties.create_index("type")
    await seed_admin()
    await seed_properties()


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
