import asyncio
import aiohttp
import json
from typing import List, Dict, Any, Set
from pathlib import Path

class LeetCodeDataProcessor:
    def __init__(self):
        self.leetcode_graphql_url = "https://leetcode.com/graphql"
        self.users: List[Dict[str, str]] = []
        self.questions: List[Dict[str, Any]] = []
        self.user_solutions: Dict[str, Set[str]] = {}
        self.base_dir = Path(__file__).parent
        
    def load_users_from_file(self, file_path: str = None) -> List[Dict[str, str]]:
        """Load users from text file"""
        if file_path is None:
            file_path = self.base_dir / "data" / "users.txt"
        else:
            file_path = Path(file_path)
            
        users = []
        try:
            print(f"[v0] Attempting to read users from: {file_path}")
            print(f"[v0] File exists: {file_path.exists()}")
            with open(file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                print(f"[v0] Read {len(lines)} lines from users file")
                for line_num, line in enumerate(lines, 1):
                    line = line.strip()
                    if line and ',' in line:
                        parts = line.split(',', 1)
                        if len(parts) == 2:
                            username, phone = parts[0].strip(), parts[1].strip()
                            users.append({"username": username, "phone_number": phone})
                            print(f"[v0] Loaded user: {username}")
            print(f"[v0] Successfully loaded {len(users)} users from file")
        except FileNotFoundError:
            print(f"[v0] ERROR: Users file not found: {file_path}")
        except Exception as e:
            print(f"[v0] ERROR: Error reading users file: {e}")
        return users
    
    def load_questions_from_file(self, file_path: str = None) -> List[Dict[str, Any]]:
        """Load questions from text file"""
        if file_path is None:
            file_path = self.base_dir / "data" / "questions.txt"
        else:
            file_path = Path(file_path)
            
        questions = []
        try:
            print(f"[v0] Attempting to read questions from: {file_path}")
            print(f"[v0] File exists: {file_path.exists()}")
            with open(file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                print(f"[v0] Read {len(lines)} lines from questions file")
                for line_num, line in enumerate(lines, 1):
                    line = line.strip()
                    if line and '.' in line:
                        parts = line.split('.', 1)
                        if len(parts) == 2:
                            try:
                                question_id = int(parts[0].strip())
                                remaining = parts[1].strip()
                                if ',' in remaining:
                                    name_part, slug_part = remaining.split(',', 1)
                                    name = name_part.strip()
                                    slug = slug_part.strip()
                                else:
                                    name = remaining
                                    slug = remaining.lower().replace(' ', '-')
                                
                                questions.append({
                                    "id": question_id,
                                    "name": name,
                                    "slug": slug
                                })
                                print(f"[v0] Loaded question: {question_id}. {name}")
                            except ValueError as e:
                                print(f"[v0] ERROR: Invalid question format on line {line_num}: {line}")
                                continue
            print(f"[v0] Successfully loaded {len(questions)} questions from file")
        except FileNotFoundError:
            print(f"[v0] ERROR: Questions file not found: {file_path}")
        except Exception as e:
            print(f"[v0] ERROR: Error reading questions file: {e}")
        return questions
    
    async def fetch_user_submissions(self, session: aiohttp.ClientSession, username: str) -> Set[str]:
        """Fetch user's solved problems from LeetCode GraphQL API"""
        query = """
        query userSubmissions($username: String!, $limit: Int) {
            recentAcSubmissionList(username: $username, limit: $limit) {
                titleSlug
            }
        }
        """
        
        payload = {
            "query": query,
            "variables": {
                "username": username,
                "limit": 1000
            }
        }
        
        try:
            async with session.post(self.leetcode_graphql_url, json=payload) as response:
                if response.status == 200:
                    data = await response.json()
                    if 'data' in data and data['data']['recentAcSubmissionList']:
                        return set(submission['titleSlug'] for submission in data['data']['recentAcSubmissionList'])
        except Exception as e:
            print(f"Error fetching data for user {username}: {e}")
        
        return set()
    
    async def fetch_all_user_data(self) -> Dict[str, Set[str]]:
        """Fetch solved problems for all users"""
        user_solutions = {}
        
        async with aiohttp.ClientSession() as session:
            tasks = []
            for user in self.users:
                task = self.fetch_user_submissions(session, user['username'])
                tasks.append((user['username'], task))
            
            for username, task in tasks:
                solved_problems = await task
                user_solutions[username] = solved_problems
                print(f"Fetched {len(solved_problems)} solved problems for {username}")
        
        return user_solutions
    
    def calculate_question_stats(self) -> Dict[str, Dict[str, Any]]:
        """Calculate statistics for each question"""
        stats = {}
        total_users = len(self.users)
        
        for question in self.questions:
            slug = question['slug']
            solved_count = sum(1 for username, solutions in self.user_solutions.items() 
                             if slug in solutions)
            
            solved_users = []
            unsolved_users = []
            
            for user in self.users:
                username = user['username']
                if username in self.user_solutions and slug in self.user_solutions[username]:
                    solved_users.append(user)
                else:
                    unsolved_users.append(user)
            
            stats[slug] = {
                "id": question['id'],
                "name": question['name'],
                "slug": slug,
                "solved": solved_count,
                "total": total_users,
                "solved_users": solved_users,
                "unsolved_users": unsolved_users
            }
        
        return stats
    
    async def refresh_all_data(self):
        """Refresh all data from files and LeetCode API"""
        print("[v0] Starting complete data refresh...")
        
        self.users.clear()
        self.questions.clear()
        self.user_solutions.clear()
        
        print("[v0] Loading fresh data from files...")
        
        raw_users = self.load_users_from_file()
        raw_questions = self.load_questions_from_file()
        
        print(f"[v0] Raw data loaded - Users: {len(raw_users)}, Questions: {len(raw_questions)}")
        
        self.users = validate_user_data(raw_users)
        self.questions = validate_question_data(raw_questions)
        
        print(f"[v0] After validation - Users: {len(self.users)}, Questions: {len(self.questions)}")
        
        if not self.users:
            print("[v0] WARNING: No users loaded after validation!")
            return {
                "users": [],
                "questions": self.questions,
                "user_solutions": {},
                "question_stats": {}
            }
        if not self.questions:
            print("[v0] WARNING: No questions loaded after validation!")
            return {
                "users": self.users,
                "questions": [],
                "user_solutions": {},
                "question_stats": {}
            }
        
        print("[v0] Fetching user submission data from LeetCode...")
        self.user_solutions = await self.fetch_all_user_data()
        
        print("[v0] Calculating question statistics...")
        question_stats = self.calculate_question_stats()
        
        print(f"[v0] Data refresh completed successfully!")
        print(f"[v0] Final counts: {len(self.users)} users, {len(self.questions)} questions, {len(question_stats)} question stats")
        
        return {
            "users": self.users,
            "questions": self.questions,
            "user_solutions": self.user_solutions,
            "question_stats": question_stats
        }

def validate_user_data(users: List[Dict[str, str]]) -> List[Dict[str, str]]:
    """Validate and clean user data"""
    valid_users = []
    for user in users:
        if user.get('username') and user.get('phone_number'):
            user['username'] = user['username'].strip()
            user['phone_number'] = user['phone_number'].strip()
            valid_users.append(user)
            print(f"[v0] Validated user: {user['username']}")
    return valid_users

def validate_question_data(questions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Validate and clean question data"""
    valid_questions = []
    for question in questions:
        if question.get('id') and question.get('name') and question.get('slug'):
            # Ensure slug is properly formatted
            question['slug'] = question['slug'].strip().lower()
            valid_questions.append(question)
    return valid_questions
