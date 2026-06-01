# TicketsVenue

TicketsVenue is a full-stack movie ticket booking application for browsing movies, registering users, selecting seats, and processing payments.

## What is included

- User authentication with registration, login, and token verification
- Movie listing, movie detail view, and seat selection flows
- Simulated payment processing via backend routes
- Protected frontend pages for authenticated users
- Swagger API documentation for backend endpoints
- Local JSON-based data persistence for users and movies

## Tech stack

- Backend: Node.js, TypeScript, Express
- Frontend: React, TypeScript, React Router, Redux Toolkit, MUI

## Prerequisites

- Node.js 18+ installed
- npm 10+ installed

## Getting Started

### Backend

1. Open a terminal in `backend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm run dev
   ```
4. Access Swagger docs at `http://localhost:5000/api/docs`

### Frontend

1. Open a terminal in `frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend app:
   ```bash
   npm start
   ```
4. Open the app at `http://localhost:3000`

## Environment variables

### Backend

Create a `.env` file in `backend/` with these values as needed:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h
```

### Frontend

Create a `.env` file in `frontend/` with this value if you want to override the backend API URL:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Backend API overview

- `POST /api/auth/register` — create a new user
- `POST /api/auth/login` — authenticate and receive a JWT
- `GET /api/auth/verify` — verify a token
- `GET /api/movies` — list all movies
- `GET /api/movies/:id` — get a single movie
- `POST /api/movies` — create a movie record
- `PUT /api/movies/:id` — update a movie
- `DELETE /api/movies/:id` — delete a movie
- `PATCH /api/movies/:id/seats` — update seat availability
- `POST /api/payments/process` — process a payment
- `GET /api/payments/status/:paymentId` — check payment status
- `GET /api/payments/health` — payment service health check
- `GET /movie-viewer/:id` — render movie details HTML for iframe embedding

## Project structure

- `backend/` — API server, routes, controllers, middleware, data files
- `frontend/` — React application, routes, components, Redux store
- `MD_Files/` — documentation, API study and testing guides

## Notes

- The frontend stores the JWT token in `localStorage` and includes it in API requests.
- The backend uses local JSON files in `backend/data/` for users and movies, so data persists between restarts.
- Run the backend first, then start the frontend.
