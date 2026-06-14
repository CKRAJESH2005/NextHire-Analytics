from pydantic import BaseModel

class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class ATSRequest(BaseModel):
    resume_skills: list[str]
    required_skills: list[str]

class JobDescription(BaseModel):
    required_skills: list[str]