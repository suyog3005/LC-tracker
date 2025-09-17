from pydantic import BaseModel
from typing import List, Optional

class User(BaseModel):
    username: str
    phone_number: str
    solved_questions: List[str] = []

class Question(BaseModel):
    id: int
    name: str
    slug: str
    solved: int
    total: int

class QuestionDetail(BaseModel):
    id: int
    name: str
    slug: str
    solved_users: List[User]
    unsolved_users: List[User]

class RefreshResponse(BaseModel):
    message: str
    users_loaded: int
    questions_loaded: int
    data_fetched: bool
