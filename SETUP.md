# LeetCode Tracker Setup Guide

## Prerequisites
- Python 3.8+
- Node.js 18+
- pip (Python package manager)

## Backend Setup (FastAPI)

1. **Navigate to the backend directory:**
   \`\`\`bash
   cd backend
   \`\`\`

2. **Install Python dependencies:**
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

3. **Start the FastAPI server:**
   \`\`\`bash
   python run.py
   \`\`\`
   
   The backend will start on `http://localhost:8000`
   You should see: "Server running on http://localhost:8000"

## Frontend Setup (Next.js)

1. **In a new terminal, navigate to the project root:**
   \`\`\`bash
   # Make sure you're in the main project directory
   \`\`\`

2. **Install dependencies (if not already done):**
   \`\`\`bash
   npm install
   \`\`\`

3. **Start the development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

## Environment Variables

The `.env.local` file should contain:
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

## Troubleshooting

### "Failed to fetch" or "Disconnect" errors:
1. **Check if FastAPI backend is running:**
   - Visit `http://localhost:8000/health` in your browser
   - You should see JSON response with status information

2. **Check if both servers are running:**
   - Backend: `http://localhost:8000` (FastAPI)
   - Frontend: `http://localhost:3000` (Next.js)

3. **Verify data files exist:**
   - `backend/data/users.txt` should contain usernames
   - `backend/data/questions.txt` should contain LeetCode question slugs

### CORS Issues:
The backend is configured with CORS enabled for `http://localhost:3000`

### Data Not Loading:
1. Click the "Refresh Data" button in the dashboard
2. Check the browser console for error messages
3. Verify the data files have valid content

## Sample Data Format

**users.txt:**
\`\`\`
john_doe
jane_smith
coding_master
\`\`\`

**questions.txt:**
\`\`\`
two-sum
add-two-numbers
longest-substring-without-repeating-characters
