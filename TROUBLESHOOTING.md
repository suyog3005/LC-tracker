# LeetCode Tracker - Troubleshooting Guide

## Refresh Not Working

If the refresh button doesn't update data after you modify `users.txt` or `questions.txt`, try these steps:

### 1. Check File Paths
Ensure your data files are in the correct location:
\`\`\`
backend/
├── data/
│   ├── users.txt
│   └── questions.txt
├── main.py
└── data_processor.py
\`\`\`

### 2. Check File Format
**users.txt format:**
\`\`\`
john_doe, +1-555-0123
jane_smith, +1-555-0456
\`\`\`

**questions.txt format:**
\`\`\`
1. Two Sum, two-sum
2. Add Two Numbers, add-two-numbers
\`\`\`

### 3. Backend Debugging
Start the FastAPI server with debug output:
\`\`\`bash
cd backend
python run.py
\`\`\`

Look for these log messages when you click refresh:
- `[v0] API: Starting data refresh...`
- `[v0] Attempting to read users from: ...`
- `[v0] Successfully loaded X users from file`

### 4. Frontend Debugging
Open browser DevTools (F12) and check the Console tab for:
- `[v0] Starting refresh...`
- `[v0] Refresh result: true`
- `[v0] Data refetch complete`

### 5. Common Issues

**Issue: "File not found" errors**
- Solution: Make sure you're running the FastAPI server from the `backend` directory
- Check that `backend/data/users.txt` and `backend/data/questions.txt` exist

**Issue: Data doesn't update after refresh**
- Solution: Clear browser cache or use Ctrl+F5 to hard refresh
- Check that the backend logs show files being read successfully

**Issue: "Failed to fetch" errors**
- Solution: Ensure FastAPI server is running on port 8000
- Check that CORS is enabled in the backend
- Verify the `.env.local` file has the correct API URL

### 6. Manual Testing
Test the refresh endpoint directly:
\`\`\`bash
curl -X POST http://localhost:8000/refresh
\`\`\`

Should return:
\`\`\`json
{
  "message": "Data refreshed successfully",
  "users_loaded": 10,
  "questions_loaded": 15,
  "data_fetched": true
}
\`\`\`

### 7. Reset Everything
If nothing works:
1. Stop both servers
2. Clear browser cache
3. Restart FastAPI server: `cd backend && python run.py`
4. Restart Next.js: `npm run dev`
5. Try refresh again
