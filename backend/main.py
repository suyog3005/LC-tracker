from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
import asyncio
import aiohttp
import json
from pathlib import Path

from data_processor import LeetCodeDataProcessor
from models import User, Question, QuestionDetail, RefreshResponse

app = FastAPI(title="LeetCode Tracker API", version="1.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

data_processor = LeetCodeDataProcessor()
app_data = {
    "users": [],
    "questions": [],
    "user_solutions": {},
    "question_stats": {}
}

@app.on_event("startup")
async def startup_event():
    """Initialize data on startup"""
    print("Starting LeetCode Tracker API...")
    try:
        # Load initial data
        result = await data_processor.refresh_all_data()
        app_data.update(result)
        print(f"Loaded {len(app_data['users'])} users and {len(app_data['questions'])} questions")
    except Exception as e:
        print(f"Error during startup: {e}")

@app.get("/")
async def root():
    return {"message": "LeetCode Tracker API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "users_count": len(app_data["users"]), "questions_count": len(app_data["questions"])}

@app.get("/questions", response_model=List[Question])
async def get_questions(
    sort_by: Optional[str] = Query(None, description="Sort by: id, name, solved, total"),
    order: Optional[str] = Query("asc", description="Order: asc, desc"),
    limit: Optional[int] = Query(None, description="Limit number of results")
):
    """Get all questions with solved statistics"""
    questions = []
    for question_data in app_data["questions"]:
        slug = question_data["slug"]
        stats = app_data["question_stats"].get(slug, {})
        questions.append(Question(
            id=question_data["id"],
            name=question_data["name"],
            slug=slug,
            solved=stats.get("solved", 0),
            total=stats.get("total", len(app_data["users"]))
        ))
    
    if sort_by:
        reverse = order.lower() == "desc"
        if sort_by == "id":
            questions.sort(key=lambda x: x.id, reverse=reverse)
        elif sort_by == "name":
            questions.sort(key=lambda x: x.name.lower(), reverse=reverse)
        elif sort_by == "solved":
            questions.sort(key=lambda x: x.solved, reverse=reverse)
        elif sort_by == "total":
            questions.sort(key=lambda x: x.total, reverse=reverse)
    
    if limit:
        questions = questions[:limit]
    
    return questions

@app.get("/question/{slug}", response_model=QuestionDetail)
async def get_question_detail(slug: str):
    """Get detailed information about a specific question"""
    if slug not in app_data["question_stats"]:
        raise HTTPException(status_code=404, detail=f"Question with slug '{slug}' not found")
    
    stats = app_data["question_stats"][slug]
    
    solved_users = [User(
        username=user["username"],
        phone_number=user["phone_number"],
        solved_questions=list(app_data["user_solutions"].get(user["username"], set()))
    ) for user in stats["solved_users"]]
    
    unsolved_users = [User(
        username=user["username"],
        phone_number=user["phone_number"],
        solved_questions=list(app_data["user_solutions"].get(user["username"], set()))
    ) for user in stats["unsolved_users"]]
    
    return QuestionDetail(
        id=stats["id"],
        name=stats["name"],
        slug=slug,
        solved_users=solved_users,
        unsolved_users=unsolved_users
    )

@app.get("/users", response_model=List[User])
async def get_users(
    sort_by: Optional[str] = Query(None, description="Sort by: username, phone_number, solved_count"),
    order: Optional[str] = Query("asc", description="Order: asc, desc"),
    limit: Optional[int] = Query(None, description="Limit number of results")
):
    """Get all users with their solved questions"""
    users = []
    for user_data in app_data["users"]:
        username = user_data["username"]
        solved_questions = list(app_data["user_solutions"].get(username, set()))
        users.append(User(
            username=username,
            phone_number=user_data["phone_number"],
            solved_questions=solved_questions
        ))
    
    if sort_by:
        reverse = order.lower() == "desc"
        if sort_by == "username":
            users.sort(key=lambda x: x.username.lower(), reverse=reverse)
        elif sort_by == "phone_number":
            users.sort(key=lambda x: x.phone_number, reverse=reverse)
        elif sort_by == "solved_count":
            users.sort(key=lambda x: len(x.solved_questions), reverse=reverse)
    
    if limit:
        users = users[:limit]
    
    return users

@app.get("/user/{username}", response_model=User)
async def get_user_detail(username: str):
    """Get detailed information about a specific user"""
    user_data = next((user for user in app_data["users"] if user["username"] == username), None)
    if not user_data:
        raise HTTPException(status_code=404, detail=f"User '{username}' not found")
    
    solved_questions = list(app_data["user_solutions"].get(username, set()))
    return User(
        username=username,
        phone_number=user_data["phone_number"],
        solved_questions=solved_questions
    )

@app.post("/refresh", response_model=RefreshResponse)
async def refresh_data():
    """Refresh all data from files and LeetCode API"""
    try:
        print("[v0] API: Starting data refresh...")
        print(f"[v0] API: Current data before refresh - Users: {len(app_data['users'])}, Questions: {len(app_data['questions'])}")
        
        app_data.clear()
        app_data.update({
            "users": [],
            "questions": [],
            "user_solutions": {},
            "question_stats": {}
        })
        
        result = await data_processor.refresh_all_data()
        print(f"[v0] API: Data processor returned - Users: {len(result.get('users', []))}, Questions: {len(result.get('questions', []))}")
        
        app_data["users"] = result.get("users", [])
        app_data["questions"] = result.get("questions", [])
        app_data["user_solutions"] = result.get("user_solutions", {})
        app_data["question_stats"] = result.get("question_stats", {})
        
        print(f"[v0] API: Final app_data after refresh - Users: {len(app_data['users'])}, Questions: {len(app_data['questions'])}")
        
        return RefreshResponse(
            message="Data refreshed successfully",
            users_loaded=len(app_data["users"]),
            questions_loaded=len(app_data["questions"]),
            data_fetched=True
        )
    except Exception as e:
        print(f"[v0] API: Error during refresh: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error refreshing data: {str(e)}")

@app.get("/stats")
async def get_stats():
    """Get overall statistics"""
    total_users = len(app_data["users"])
    total_questions = len(app_data["questions"])
    total_solutions = sum(len(solutions) for solutions in app_data["user_solutions"].values())
    
    if total_users > 0:
        avg_solutions = total_solutions / total_users
        user_solution_counts = [len(solutions) for solutions in app_data["user_solutions"].values()]
        max_solutions = max(user_solution_counts) if user_solution_counts else 0
        min_solutions = min(user_solution_counts) if user_solution_counts else 0
    else:
        avg_solutions = 0
        max_solutions = 0
        min_solutions = 0
    
    # Calculate question difficulty distribution (based on solve rate)
    easy_questions = sum(1 for stats in app_data["question_stats"].values() 
                        if stats["total"] > 0 and stats["solved"] / stats["total"] > 0.7)
    medium_questions = sum(1 for stats in app_data["question_stats"].values() 
                          if stats["total"] > 0 and 0.3 <= stats["solved"] / stats["total"] <= 0.7)
    hard_questions = sum(1 for stats in app_data["question_stats"].values() 
                        if stats["total"] > 0 and stats["solved"] / stats["total"] < 0.3)
    
    return {
        "total_users": total_users,
        "total_questions": total_questions,
        "total_solutions": total_solutions,
        "average_solutions_per_user": round(avg_solutions, 2),
        "max_solutions_by_user": max_solutions,
        "min_solutions_by_user": min_solutions,
        "question_difficulty_distribution": {
            "easy": easy_questions,
            "medium": medium_questions,
            "hard": hard_questions
        }
    }

@app.get("/search")
async def search(
    q: str = Query(..., description="Search query"),
    type: str = Query("all", description="Search type: all, users, questions")
):
    """Search users and questions"""
    results = {"users": [], "questions": []}
    query = q.lower()
    
    if type in ["all", "users"]:
        for user_data in app_data["users"]:
            if (query in user_data["username"].lower() or 
                query in user_data["phone_number"]):
                solved_questions = list(app_data["user_solutions"].get(user_data["username"], set()))
                results["users"].append({
                    "username": user_data["username"],
                    "phone_number": user_data["phone_number"],
                    "solved_count": len(solved_questions)
                })
    
    if type in ["all", "questions"]:
        for question_data in app_data["questions"]:
            if (query in question_data["name"].lower() or 
                query in question_data["slug"].lower() or 
                query == str(question_data["id"])):
                slug = question_data["slug"]
                stats = app_data["question_stats"].get(slug, {})
                results["questions"].append({
                    "id": question_data["id"],
                    "name": question_data["name"],
                    "slug": slug,
                    "solved": stats.get("solved", 0),
                    "total": stats.get("total", len(app_data["users"]))
                })
    
    return results

@app.get("/leaderboard")
async def get_leaderboard(limit: int = Query(10, description="Number of top users to return")):
    """Get user leaderboard based on solved questions"""
    users_with_counts = []
    for user_data in app_data["users"]:
        username = user_data["username"]
        solved_count = len(app_data["user_solutions"].get(username, set()))
        users_with_counts.append({
            "username": username,
            "phone_number": user_data["phone_number"],
            "solved_count": solved_count,
            "rank": 0  # Will be set after sorting
        })
    
    # Sort by solved count (descending)
    users_with_counts.sort(key=lambda x: x["solved_count"], reverse=True)
    
    # Assign ranks
    for i, user in enumerate(users_with_counts):
        user["rank"] = i + 1
    
    return users_with_counts[:limit]
