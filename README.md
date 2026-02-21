# 🌊 Ripple — Community Help Exchange

A full-stack web application where community members help each other using a **time-banking system** with a "Pay It Forward" model and **D3.js help chain visualization**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB with Mongoose (in-memory for dev) |
| Auth | JWT + bcrypt |
| Visualization | D3.js (force-directed graph) |

---

## Features

### Module 1: Authentication + User Profile
- Register with name, email, password, city
- Login returns JWT token (stored in localStorage)
- Protected routes via Bearer token middleware
- Edit profile: name, city, photo URL, skills offered/needed
- New users get **5 free hours** on signup

### Module 2: Help Request System
- Post help requests with title, description, skill, hours, type (Normal/SOS), location
- Home dashboard shows all open requests
- **SOS requests appear at top** with red badge
- Any user can accept a request
- Both parties mark it as completed
- Hours transfer automatically on completion

### Module 3: Pay It Forward
- After receiving help, user **cannot** repay the same helper
- Must help another person to clear their debt
- Orange alert banner shown throughout the app
- Full chain stored as linked nodes with unique Chain IDs

### Module 4: Help Chain Visualizer (D3.js)
- Animated force-directed graph on every profile
- Nodes appear one by one with fade-in animation
- Hover tooltips show what help was given
- "Your help has reached N people" counter
- Placeholder shown for new users

### Module 5: Leaderboard
- Top 10 helpers ranked by weekly hours given + chain size
- Resets every Monday automatically
- Medal icons (🥇🥈🥉) for top 3
- Current user's rank shown even outside top 10

---

## Project Structure

```
ripple/
├── backend/
│   ├── config/db.js          # MongoDB (in-memory) connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chainController.js
│   │   ├── leaderboardController.js
│   │   ├── pitfController.js
│   │   └── requestController.js
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT Bearer token validation
│   ├── models/
│   │   ├── User.js
│   │   ├── HelpRequest.js
│   │   └── HelpChain.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── chainRoutes.js
│   │   ├── leaderboardRoutes.js
│   │   ├── pitfRoutes.js
│   │   └── requestRoutes.js
│   ├── server.js
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ChainVisualizer.jsx  # D3.js animated graph
    │   │   ├── Navbar.jsx
    │   │   └── RequestCard.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx      # Global auth state
    │   ├── pages/
    │   │   ├── HomePage.jsx         # Dashboard with request feed
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── PostRequestPage.jsx
    │   │   ├── ProfilePage.jsx      # My profile + chain visualizer
    │   │   ├── UserProfilePage.jsx  # View-only other users
    │   │   └── LeaderboardPage.jsx
    │   ├── utils/
    │   │   └── api.js               # Axios instance with JWT interceptor
    │   └── App.jsx
    └── vite.config.js
```

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register, returns JWT
- `POST /api/auth/login` — Login, returns JWT
- `GET /api/auth/me` — Get current user (protected)
- `PUT /api/auth/profile` — Update profile (protected)
- `GET /api/auth/user/:id` — Get any user by ID

### Help Requests
- `GET /api/requests` — All open requests
- `POST /api/requests` — Create request (protected)
- `PUT /api/requests/:id/accept` — Accept request (protected)
- `PUT /api/requests/:id/complete` — Mark done (protected)
- `GET /api/requests/mine` — My requests (protected)

### Pay It Forward
- `GET /api/pitf/status` — Check PITF status (protected)
- `POST /api/pitf/fulfill/:requestId` — Fulfill PITF (protected)

### Chain
- `GET /api/chain/:userId` — Get help chain for user

### Leaderboard
- `GET /api/leaderboard` — Top 10 weekly helpers (protected)

---

## Running Locally

```bash
# Start backend (port 5000)
cd backend && npm start

# Start frontend (port 3000)
cd frontend && npm run dev
```

The frontend dev server proxies `/api` calls to the backend.

---

## UI Colors
- **Primary (Teal)**: `#0D9488`
- **Accent (Orange)**: `#F97316` — used for SOS and Pay It Forward alerts
