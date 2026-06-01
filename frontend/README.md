# TicketsVenue Frontend

The frontend application for TicketsVenue is built with React, TypeScript, React Router, Redux Toolkit, and Material UI.

## What it does

- Displays a movie catalog and embedded movie viewer
- Handles user registration and login
- Protects routes for authenticated users
- Provides seat selection and payment pages
- Verifies user token on app load

## Prerequisites

- Node.js installed
- npm installed

## Setup

1. Change directory to `frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
4. Build production assets:
   ```bash
   npm run build
   ```

## Environment variables

Create a `.env` file in `frontend/` to override the backend API URL:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

If not set, the frontend defaults to `http://localhost:5000/api`.

## Routes

- `/auth` — login and registration page
- `/` — movie list (requires auth)
- `/movie/:id` — movie details page (requires auth)
- `/user-details` — user profile page (requires auth)
- `/payment` — payment checkout page (requires auth)

## Key components

- `MovieListWithIframe` — main movie catalog page
- `MovieDetails` — detailed movie and seat selection view
- `PaymentPage` — payment flow and confirmation
- `AuthPage` — login/register forms
- `ProtectedRoute` — guards authenticated routes
- `api/client.ts` — Axios client with JWT token interceptor

## Authentication flow

- JWT token is stored in `localStorage`
- Axios automatically attaches `Authorization: Bearer <token>` to API requests
- If a 401 response occurs, the app clears auth data and redirects to `/auth`
- The app calls `verifyToken` on startup to validate the current user session

## Scripts

- `npm start` — run the app in development mode
- `npm run build` — build production-ready assets
- `npm test` — run tests via React Scripts
- `npm run eject` — eject create-react-app configuration

## Notes

- Start the backend before running the frontend.
- The app uses Redux Toolkit and React Router v6.
- API requests are sent to the backend API at `REACT_APP_API_URL`.
