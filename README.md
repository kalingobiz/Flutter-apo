# TaskFlow - Modern Task Management App

A beautiful, full-stack task management application built with React, Express.js, and SQLite.

## Features

- ✨ Modern, responsive UI with beautiful animations
- 📝 Create, edit, and delete tasks
- 🏷️ Organize tasks with categories and priorities
- 🔍 Search and filter functionality
- 📊 Dashboard with task statistics
- 🌙 Dark/Light mode toggle
- 📱 Mobile-responsive design
- 🔐 User authentication (coming soon)

## Tech Stack

**Frontend:**
- React 18 with Hooks
- Modern CSS with animations
- Responsive design
- Local storage for persistence

**Backend:**
- Express.js REST API
- SQLite database
- CORS enabled
- Security middleware

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the development servers:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Endpoints

- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task
- `GET /api/categories` - Get all categories

## Project Structure

```
taskflow-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── styles/
│   └── package.json
├── server/                 # Express backend
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── index.js
├── database/              # SQLite database
└── package.json
```

## Development

- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run lint` - Run linting

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details