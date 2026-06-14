from fastapi import FastAPI, UploadFile, File
from database.db import engine, Base
from models.user import User

from sqlalchemy.orm import Session
from fastapi import Depends
from database.deps import get_db
from models.schemas import UserCreate, UserLogin, ATSRequest, JobDescription

from resume_parser import extract_text_from_pdf, extract_skills, recommend_roles, learning_path
from ats_engine import calculate_ats_score, get_candidate_rank

from fastapi.middleware.cors import CORSMiddleware
latest_report = {}
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {
        "project": "NextHire Analytics",
        "status": "Running"
    }

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):

    global latest_report

    file_path = file.filename

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    text = extract_text_from_pdf(file_path)

    skills = extract_skills(text)

    roles = recommend_roles(skills)

    roadmap = learning_path(roles)

    required_skills = [
        "Python",
        "SQL",
        "Machine Learning",
        "AWS",
        "Docker"
    ]

    score = calculate_ats_score(
        skills,
        required_skills
    )

    rank = get_candidate_rank(score)

    missing_skills = list(
        set(required_skills) - set(skills)
    )

    latest_report = {
        "candidate": file.filename,
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "skills": skills,
        "missing_skills": missing_skills,
        "recommended_roles": roles,
        "learning_path": roadmap
    }

    return {
        "filename": file.filename,
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "skills": skills,
        "missing_skills": missing_skills,
        "recommended_roles": roles,
        "learning_path": roadmap,
        "text": text
    }
    return latest_report
    



@app.get("/ats-score")
def ats_score():

    resume_skills = [
        "Python",
        "Machine Learning",
        "SQL"
    ]

    required_skills = [
        "Python",
        "Machine Learning",
        "SQL",
        "AWS",
        "Docker"
    ]

    score = calculate_ats_score(
        resume_skills,
        required_skills
    )

    return {
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "ats_score": score
    }

@app.get("/candidate-report")
def candidate_report():

    global latest_report

    if not latest_report:
        return {
            "candidate": "No Resume Uploaded",
            "ats_score": 0,
            "job_match": 0,
            "rank": "N/A",
            "skills": [],
            "missing_skills": [],
            "recommended_roles": [],
            "learning_path": []
        }

    return latest_report

@app.post("/register")
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    new_user = User(
        name=user.name,
        email=user.email,
        password=user.password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User Registered Successfully",
        "user_id": new_user.id
    }

@app.post("/login")
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not existing_user:
        return {
            "message": "User Not Found"
        }

    if existing_user.password != user.password:
        return {
            "message": "Invalid Password"
        }

    return {
        "message": "Login Successful",
        "user_id": existing_user.id,
        "name": existing_user.name
    }

@app.post("/analyze")
def analyze_resume(data: ATSRequest):

    score = calculate_ats_score(
        data.resume_skills,
        data.required_skills
        
    )
    
    rank = get_candidate_rank(score)
    

    missing_skills = list(
        set(data.required_skills)
        - set(data.resume_skills)
    )

    return {
        "ats_score": score,
        "job_match": score,
        "rank": rank,
        "missing_skills": missing_skills
    }

@app.get("/test-parser")
def test_parser():

    return {
        "message": "Resume Parser Ready"
    }

@app.post("/job-match")
def job_match(data: ATSRequest):

    score = calculate_ats_score(
        data.resume_skills,
        data.required_skills
    )

    missing_skills = list(
        set(data.required_skills)
        - set(data.resume_skills)
    )

    return {
        "job_match_percentage": score,
        "missing_skills": missing_skills
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)