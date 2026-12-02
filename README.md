# Digital Notice Board (MERN Stack)

A full-stack digital notice board built with React, HTML, CSS, Bootstrap, JavaScript, Node.js, Express.js and MongoDB.

## Features
- Public notice board with search and category filtering
- Notice details, publish date and expiry date
- Admin login using JWT
- Admin dashboard to create, edit and delete notices
- Password hashing with bcrypt
- Responsive Bootstrap UI
- MongoDB persistence through Mongoose

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## 1. Configure the backend

Open a terminal:

```bash
cd backend
```

Copy `.env.example` to `.env` and edit it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/digital_notice_board
JWT_SECRET=replace_this_with_a_long_random_secret
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345
CLIENT_URL=http://localhost:5173
```

Install and start:

```bash
npm install
npm run seed:admin
npm run dev
```

The seed command creates the admin account if it does not already exist. Change the example password before using this project outside local development.

Backend runs at `http://localhost:5000`.

## 2. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Admin login
- Email: `admin@example.com`
- Password: `Admin@12345`

These are the example values in `.env.example`. Use the values you set in your backend `.env`.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/notices` | Public | List notices (supports `search`, `category`) |
| GET | `/api/notices/:id` | Public | Get one notice |
| POST | `/api/auth/login` | Public | Admin login |
| GET | `/api/auth/me` | Admin | Verify token |
| POST | `/api/notices` | Admin | Create notice |
| PUT | `/api/notices/:id` | Admin | Update notice |
| DELETE | `/api/notices/:id` | Admin | Delete notice |
| GET | `/api/health` | Public | API health check |

Protected endpoints require:
`Authorization: Bearer YOUR_JWT_TOKEN`

## Notes
- Notices with an expiry date in the past are not shown on the public board.
- The admin dashboard can still list all notices, including expired ones.
- This is a learning/portfolio project. For production, add rate limiting, stronger validation, HTTPS, secure deployment configuration and an account-management workflow.
