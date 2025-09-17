# LeetCode Tracker Dashboard

A full-stack web application that tracks LeetCode problem-solving progress across multiple users.

## Features

- **Question-wise View**: See which users have solved specific problems
- **User-wise View**: Track individual user progress and solved questions
- **Real-time Data**: Fetches live data from LeetCode's GraphQL API
- **Interactive Dashboard**: Click on questions for detailed breakdowns
- **Responsive Design**: Works on desktop and mobile devices
- **Smooth Animations**: Enhanced UX with Framer Motion

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and better developer experience
- **Tailwind CSS** - Utility-first CSS framework
- **ShadCN/UI** - Modern UI component library
- **Framer Motion** - Smooth animations and transitions

### Backend
- **FastAPI** - Modern Python web framework
- **Async/Await** - Non-blocking API calls to LeetCode
- **Pydantic** - Data validation and serialization
- **CORS** - Cross-origin resource sharing for frontend

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
\`\`\`bash
cd backend
\`\`\`

2. Install Python dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

3. Start the FastAPI server:
\`\`\`bash
python run.py
\`\`\`

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Install Node.js dependencies:
\`\`\`bash
npm install
\`\`\`

2. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

The dashboard will be available at `http://localhost:3000`

## API Endpoints

- `GET /questions` - Get all questions with solve statistics
- `GET /question/{slug}` - Get detailed question information
- `GET /users` - Get all users with their solved questions
- `GET /user/{username}` - Get specific user details
- `GET /stats` - Get overall statistics
- `POST /refresh` - Refresh data from LeetCode API
- `GET /search` - Search users and questions
- `GET /leaderboard` - Get user leaderboard
- `GET /health` - Health check endpoint

## Data Sources

The application reads from two text files:

### users.txt
\`\`\`
username1, +1-555-0123
username2, +1-555-0456
\`\`\`

### questions.txt
\`\`\`
1. Two Sum, two-sum
2. Add Two Numbers, add-two-numbers
\`\`\`

## Configuration

Set the API URL in your environment:
\`\`\`bash
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
