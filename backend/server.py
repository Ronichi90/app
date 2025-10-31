from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-this')
ALGORITHM = "HS256"

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    name: str
    email: EmailStr
    phone: str
    address: str
    points: int = 0
    role: str = "user"  # user or admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    password: str
    name: str
    email: EmailStr
    phone: str
    address: str

class UserLogin(BaseModel):
    username: str
    password: str

class WasteCategory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    point_per_kg: int
    icon: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WasteCategoryCreate(BaseModel):
    name: str
    description: str
    point_per_kg: int
    icon: str

class WasteSubmission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    category_id: str
    category_name: str
    weight_kg: float
    points_earned: int
    status: str = "pending"  # pending, approved, rejected
    notes: Optional[str] = None
    submission_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    processed_by_admin: Optional[str] = None
    processed_at: Optional[datetime] = None

class WasteSubmissionCreate(BaseModel):
    category_id: str
    weight_kg: float
    notes: Optional[str] = None

class Reward(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    points_required: int
    stock: int
    image_url: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RewardCreate(BaseModel):
    name: str
    description: str
    points_required: int
    stock: int
    image_url: str

class Redemption(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    reward_id: str
    reward_name: str
    points_spent: int
    status: str = "pending"  # pending, completed, cancelled
    redemption_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

class RedemptionCreate(BaseModel):
    reward_id: str

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

async def create_notification(user_id: str, title: str, message: str):
    notification = Notification(user_id=user_id, title=title, message=message)
    doc = notification.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.notifications.insert_one(doc)

# Auth Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if username exists
    existing = await db.users.find_one({"username": user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    # Create user
    user = User(**user_data.model_dump(exclude={"password"}))
    doc = user.model_dump()
    doc['password'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    # Create token
    token = create_access_token({"user_id": user.id})
    
    return {"message": "Registration successful", "token": token, "user": user}

@api_router.post("/auth/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({"username": login_data.username}, {"_id": 0})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"user_id": user["id"]})
    user.pop("password")
    
    return {"message": "Login successful", "token": token, "user": user}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    current_user.pop("password", None)
    return current_user

# Waste Categories Routes
@api_router.get("/categories", response_model=List[WasteCategory])
async def get_categories():
    categories = await db.waste_categories.find({}, {"_id": 0}).to_list(1000)
    for cat in categories:
        if isinstance(cat['created_at'], str):
            cat['created_at'] = datetime.fromisoformat(cat['created_at'])
    return categories

@api_router.post("/categories", response_model=WasteCategory)
async def create_category(category_data: WasteCategoryCreate, admin: dict = Depends(get_current_admin)):
    category = WasteCategory(**category_data.model_dump())
    doc = category.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.waste_categories.insert_one(doc)
    return category

# Waste Submissions Routes
@api_router.post("/submissions", response_model=WasteSubmission)
async def create_submission(submission_data: WasteSubmissionCreate, current_user: dict = Depends(get_current_user)):
    # Get category
    category = await db.waste_categories.find_one({"id": submission_data.category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    points_earned = int(submission_data.weight_kg * category['point_per_kg'])
    
    submission = WasteSubmission(
        user_id=current_user['id'],
        category_id=submission_data.category_id,
        category_name=category['name'],
        weight_kg=submission_data.weight_kg,
        points_earned=points_earned,
        notes=submission_data.notes
    )
    
    doc = submission.model_dump()
    doc['submission_date'] = doc['submission_date'].isoformat()
    await db.waste_submissions.insert_one(doc)
    
    # Create notification
    await create_notification(
        current_user['id'],
        "Submission Received",
        f"Your waste submission of {submission_data.weight_kg}kg {category['name']} is pending approval."
    )
    
    return submission

@api_router.get("/submissions/user", response_model=List[WasteSubmission])
async def get_user_submissions(current_user: dict = Depends(get_current_user)):
    submissions = await db.waste_submissions.find({"user_id": current_user['id']}, {"_id": 0}).sort("submission_date", -1).to_list(1000)
    for sub in submissions:
        if isinstance(sub['submission_date'], str):
            sub['submission_date'] = datetime.fromisoformat(sub['submission_date'])
        if sub.get('processed_at') and isinstance(sub['processed_at'], str):
            sub['processed_at'] = datetime.fromisoformat(sub['processed_at'])
    return submissions

@api_router.get("/submissions", response_model=List[WasteSubmission])
async def get_all_submissions(admin: dict = Depends(get_current_admin)):
    submissions = await db.waste_submissions.find({}, {"_id": 0}).sort("submission_date", -1).to_list(1000)
    for sub in submissions:
        if isinstance(sub['submission_date'], str):
            sub['submission_date'] = datetime.fromisoformat(sub['submission_date'])
        if sub.get('processed_at') and isinstance(sub['processed_at'], str):
            sub['processed_at'] = datetime.fromisoformat(sub['processed_at'])
    return submissions

@api_router.put("/submissions/{submission_id}/approve")
async def approve_submission(submission_id: str, admin: dict = Depends(get_current_admin)):
    submission = await db.waste_submissions.find_one({"id": submission_id}, {"_id": 0})
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    # Update submission
    await db.waste_submissions.update_one(
        {"id": submission_id},
        {"$set": {
            "status": "approved",
            "processed_by_admin": admin['id'],
            "processed_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Add points to user
    await db.users.update_one(
        {"id": submission['user_id']},
        {"$inc": {"points": submission['points_earned']}}
    )
    
    # Create notification
    await create_notification(
        submission['user_id'],
        "Submission Approved",
        f"Your waste submission has been approved! You earned {submission['points_earned']} points."
    )
    
    return {"message": "Submission approved"}

@api_router.put("/submissions/{submission_id}/reject")
async def reject_submission(submission_id: str, admin: dict = Depends(get_current_admin)):
    submission = await db.waste_submissions.find_one({"id": submission_id}, {"_id": 0})
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    await db.waste_submissions.update_one(
        {"id": submission_id},
        {"$set": {
            "status": "rejected",
            "processed_by_admin": admin['id'],
            "processed_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Create notification
    await create_notification(
        submission['user_id'],
        "Submission Rejected",
        "Your waste submission has been rejected. Please contact admin for details."
    )
    
    return {"message": "Submission rejected"}

# Rewards Routes
@api_router.get("/rewards", response_model=List[Reward])
async def get_rewards():
    rewards = await db.rewards.find({}, {"_id": 0}).to_list(1000)
    for reward in rewards:
        if isinstance(reward['created_at'], str):
            reward['created_at'] = datetime.fromisoformat(reward['created_at'])
    return rewards

@api_router.post("/rewards", response_model=Reward)
async def create_reward(reward_data: RewardCreate, admin: dict = Depends(get_current_admin)):
    reward = Reward(**reward_data.model_dump())
    doc = reward.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.rewards.insert_one(doc)
    return reward

# Redemptions Routes
@api_router.post("/redemptions", response_model=Redemption)
async def create_redemption(redemption_data: RedemptionCreate, current_user: dict = Depends(get_current_user)):
    # Get reward
    reward = await db.rewards.find_one({"id": redemption_data.reward_id}, {"_id": 0})
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    # Check stock
    if reward['stock'] <= 0:
        raise HTTPException(status_code=400, detail="Reward out of stock")
    
    # Check user points
    if current_user['points'] < reward['points_required']:
        raise HTTPException(status_code=400, detail="Insufficient points")
    
    redemption = Redemption(
        user_id=current_user['id'],
        reward_id=redemption_data.reward_id,
        reward_name=reward['name'],
        points_spent=reward['points_required']
    )
    
    doc = redemption.model_dump()
    doc['redemption_date'] = doc['redemption_date'].isoformat()
    await db.redemptions.insert_one(doc)
    
    # Deduct points
    await db.users.update_one(
        {"id": current_user['id']},
        {"$inc": {"points": -reward['points_required']}}
    )
    
    # Reduce stock
    await db.rewards.update_one(
        {"id": redemption_data.reward_id},
        {"$inc": {"stock": -1}}
    )
    
    # Create notification
    await create_notification(
        current_user['id'],
        "Redemption Successful",
        f"You have successfully redeemed {reward['name']} for {reward['points_required']} points!"
    )
    
    return redemption

@api_router.get("/redemptions/user", response_model=List[Redemption])
async def get_user_redemptions(current_user: dict = Depends(get_current_user)):
    redemptions = await db.redemptions.find({"user_id": current_user['id']}, {"_id": 0}).sort("redemption_date", -1).to_list(1000)
    for red in redemptions:
        if isinstance(red['redemption_date'], str):
            red['redemption_date'] = datetime.fromisoformat(red['redemption_date'])
        if red.get('completed_at') and isinstance(red['completed_at'], str):
            red['completed_at'] = datetime.fromisoformat(red['completed_at'])
    return redemptions

@api_router.get("/redemptions", response_model=List[Redemption])
async def get_all_redemptions(admin: dict = Depends(get_current_admin)):
    redemptions = await db.redemptions.find({}, {"_id": 0}).sort("redemption_date", -1).to_list(1000)
    for red in redemptions:
        if isinstance(red['redemption_date'], str):
            red['redemption_date'] = datetime.fromisoformat(red['redemption_date'])
        if red.get('completed_at') and isinstance(red['completed_at'], str):
            red['completed_at'] = datetime.fromisoformat(red['completed_at'])
    return redemptions

# Notifications Routes
@api_router.get("/notifications/user", response_model=List[Notification])
async def get_user_notifications(current_user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find({"user_id": current_user['id']}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for notif in notifications:
        if isinstance(notif['created_at'], str):
            notif['created_at'] = datetime.fromisoformat(notif['created_at'])
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"id": notification_id, "user_id": current_user['id']},
        {"$set": {"is_read": True}}
    )
    return {"message": "Notification marked as read"}

# Dashboard Routes
@api_router.get("/dashboard/user")
async def get_user_dashboard(current_user: dict = Depends(get_current_user)):
    total_submissions = await db.waste_submissions.count_documents({"user_id": current_user['id']})
    approved_submissions = await db.waste_submissions.count_documents({"user_id": current_user['id'], "status": "approved"})
    total_redemptions = await db.redemptions.count_documents({"user_id": current_user['id']})
    unread_notifications = await db.notifications.count_documents({"user_id": current_user['id'], "is_read": False})
    
    return {
        "points": current_user['points'],
        "total_submissions": total_submissions,
        "approved_submissions": approved_submissions,
        "total_redemptions": total_redemptions,
        "unread_notifications": unread_notifications
    }

@api_router.get("/dashboard/admin")
async def get_admin_dashboard(admin: dict = Depends(get_current_admin)):
    total_users = await db.users.count_documents({"role": "user"})
    pending_submissions = await db.waste_submissions.count_documents({"status": "pending"})
    total_submissions = await db.waste_submissions.count_documents({})
    total_redemptions = await db.redemptions.count_documents({})
    
    return {
        "total_users": total_users,
        "pending_submissions": pending_submissions,
        "total_submissions": total_submissions,
        "total_redemptions": total_redemptions
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db():
    # Create default admin user if not exists
    admin = await db.users.find_one({"username": "admin"})
    if not admin:
        admin_user = User(
            username="admin",
            name="Administrator",
            email="admin@banksampah.com",
            phone="08123456789",
            address="Admin Office",
            role="admin",
            points=0
        )
        doc = admin_user.model_dump()
        doc['password'] = hash_password("admin123")
        doc['created_at'] = doc['created_at'].isoformat()
        await db.users.insert_one(doc)
        logger.info("Default admin user created: admin/admin123")
    
    # Create default waste categories if not exists
    categories_count = await db.waste_categories.count_documents({})
    if categories_count == 0:
        default_categories = [
            {"name": "Plastik", "description": "Botol plastik, kemasan plastik, plastik bekas", "point_per_kg": 100, "icon": "🥤"},
            {"name": "Kertas", "description": "Kertas koran, majalah, kardus tipis", "point_per_kg": 80, "icon": "📄"},
            {"name": "Logam", "description": "Kaleng, besi, aluminium", "point_per_kg": 150, "icon": "🔩"},
            {"name": "Kaca", "description": "Botol kaca, pecahan kaca", "point_per_kg": 70, "icon": "🍾"},
            {"name": "Elektronik", "description": "Barang elektronik bekas", "point_per_kg": 200, "icon": "📱"},
            {"name": "Minyak Jelantah", "description": "Minyak goreng bekas", "point_per_kg": 50, "icon": "🛢️"},
            {"name": "Kardus", "description": "Kardus tebal, dus bekas", "point_per_kg": 90, "icon": "📦"},
            {"name": "Botol Kaca", "description": "Botol kaca utuh", "point_per_kg": 120, "icon": "🍼"},
        ]
        
        for cat_data in default_categories:
            category = WasteCategory(**cat_data)
            doc = category.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.waste_categories.insert_one(doc)
        
        logger.info("Default waste categories created")
    
    # Create default rewards if not exists
    rewards_count = await db.rewards.count_documents({})
    if rewards_count == 0:
        default_rewards = [
            {"name": "Voucher Belanja 50K", "description": "Voucher belanja senilai Rp 50.000", "points_required": 500, "stock": 10, "image_url": "🎟️"},
            {"name": "Tas Belanja Ramah Lingkungan", "description": "Tas belanja reusable", "points_required": 300, "stock": 20, "image_url": "🛍️"},
            {"name": "Voucher Belanja 100K", "description": "Voucher belanja senilai Rp 100.000", "points_required": 1000, "stock": 5, "image_url": "🎫"},
            {"name": "Tumbler Stainless", "description": "Tumbler stainless 500ml", "points_required": 800, "stock": 15, "image_url": "🥤"},
        ]
        
        for reward_data in default_rewards:
            reward = Reward(**reward_data)
            doc = reward.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.rewards.insert_one(doc)
        
        logger.info("Default rewards created")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
