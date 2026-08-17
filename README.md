# RadarAI 📡

> **Your radar for discovering AI tools.**

RadarAI is a backend API powering an AI Tools Directory — a platform where users submit AI tools and anyone can discover them by recency, popularity, or relation. Just like a radar scans its surroundings and surfaces what matters, RadarAI scans the flood of new AI tools and puts the important ones on your screen.

Built for the **Learnable 25/26 Standardisation Test**.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| Auth | JWT (JSON Web Tokens) |
| Security | bcryptjs password hashing |

## Features

- ✅ Register and log in to receive a JWT token
- ✅ Authenticated users can submit AI tools (name, description, category, link)
- ✅ Authenticated users can upvote tools (one vote per user — no double voting)
- ✅ Anyone can browse the most **recent** tools
- ✅ Anyone can browse the most **popular** tools
- ✅ Anyone can discover tools **related** to a specific tool

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Create an account, returns JWT |
| POST | `/api/auth/login` | ❌ | Log in, returns JWT |
| POST | `/api/tools` | ✅ | Submit a new AI tool |
| POST | `/api/tools/:id/upvote` | ✅ | Upvote a tool (once per user) |
| GET | `/api/tools/recent?limit=10` | ❌ | Recently added tools (newest first) |
| GET | `/api/tools/popular?limit=10` | ❌ | Most upvoted tools first |
| GET | `/api/tools/:id/related?limit=5` | ❌ | Tools related to a specific tool |

## Postman Documentation

The full interactive API documentation is published on Postman:

👉 **https://documenter.getpostman.com/view/29660512/2sBYAq1Dzx**

The collection covers all 7 endpoints (register, login, submit tool, upvote, recent, popular, related) with sample request bodies, descriptions, and automatic JWT token capture on login — exactly as demoed.

## Getting Started

### 1. Prerequisites

- Node.js (v18+)
- A MongoDB Atlas cluster (free tier works)

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Copy `.env.example` to `.env` and fill in your values:

```bash
# .env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/radarai?retryWrites=true&w=majority
JWT_SECRET=some-long-random-secret-string
PORT=5000
```

### 4. Seed the database

Creates a demo user and 24 AI tools across 8 categories:

```bash
npm run seed
```

Demo credentials: `demo@radarai.com` / `password123`

### 5. Start the server

```bash
# development (auto-restart)
npm run dev

# production
npm start
```

The API runs on `http://localhost:5000` || `https://radarai.onrender.com/`.

## Design Decisions

### How "Popular" works
Every tool document stores an `upvoteCount` field. When a user upvotes, the API:
1. Records a vote in a separate `Upvotes` collection (with a **compound unique index** on `user + tool`, guaranteeing one vote per user per tool),
2. Atomically increments the tool's `upvoteCount` using MongoDB's `$inc` operator.

The Popular endpoint simply sorts by `upvoteCount` descending (ties broken by recency) — a fast indexed sort, no on-the-fly counting needed.

### How "Related" works
**Related = same category.** The Related endpoint finds tools that share the tool's category, excludes the tool itself, and ranks them by upvote count. This is a deliberate, explainable design choice: if you're looking at an image-generation tool, the tools most likely to interest you are other image-generation tools. Because categories differ, two different tools are guaranteed to return different related results.

### How "Recent" works
Mongoose timestamps give every tool a `createdAt`. The Recent endpoint sorts by `createdAt` descending.

## Project Structure

```
radarai/
├── src/
│   ├── config/db.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js           # name, email, bcrypt-hashed password
│   │   ├── Tool.js           # the AI tool listing
│   │   └── Upvote.js         # one-vote-per-user record
│   ├── middleware/auth.js    # JWT verification ("protect")
│   ├── controllers/
│   │   ├── authController.js # register + login
│   │   └── toolController.js # submit, upvote, recent, popular, related
│   ├── routes/
│   │   ├── auth.js
│   │   └── tools.js
│   └── server.js             # Express app entry point
├── seed/seed.js              # seeds 24 tools + demo user
├── test/api-test.js          # end-to-end API test suite (15 checks)
├── docs/video-prep.md        # cheat sheet for the demo video
└── .env.example