# Task Manager

A full-stack team task manager application built with React, Vite, Node.js, Express, MongoDB Atlas, JWT authentication, and bcrypt password hashing.

## Project Structure

```
taskmanager/
├── client/         (React frontend)
│   ├── src/
│   ├── .env
│   └── vite.config.js
├── server/         (Express backend)
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   ├── .env
│   └── server.js
└── README.md
```

## Local Setup

### Backend

1. Open terminal in `server/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `server/.env.example` to `server/.env` and update the values:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend

1. Open terminal in `client/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify `client/.env` contains:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```

### Usage

- Visit `http://localhost:5173`
- Register a user or login
- Use the dashboard, tasks, projects, and team views

## Deployment

### Backend Deployment (Render.com)

1. Create a new web service in Render.
2. Connect your repository and point the root to `server/`.
3. Set the start command to:
   ```bash
   npm start
   ```
4. Add environment variables in Render:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `PORT` (usually `5000`)
   - `CLIENT_URL` set to your Vercel frontend URL
5. Deploy the service.

### Frontend Deployment (Vercel)

1. Create a new Vercel project from the repository.
2. Set the root directory to `client/`.
3. Add environment variable:
   - `VITE_API_URL=https://your-render-backend-url.onrender.com/api`
4. Vercel will detect Vite and deploy automatically.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/users`
- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/health`

## Notes

- Authentication uses JWT tokens stored in `localStorage`.
- API requests include the `Authorization: Bearer <token>` header.
- Protected routes return `401` for missing/invalid tokens and `403` for forbidden access.
- Passwords never return in API responses.
- Backend uses `.lean()` where appropriate for better performance.
