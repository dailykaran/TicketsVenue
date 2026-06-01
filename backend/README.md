# TicketsVenue Backend

The backend API for TicketsVenue is built with Node.js, TypeScript, and Express. It provides authentication, movie management, payment simulation, and Swagger documentation.

## Key features

- JWT authentication (`/api/auth`)
- User registration and login
- Movie CRUD endpoints and seat updates
- Simulated payment processing
- Swagger UI documentation at `/api/docs`
- CORS and security header support

## Prerequisites

- Node.js 18+ installed
- npm installed

## Setup

1. Change directory to `backend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build the backend:
   ```bash
   npm run build
   ```

## Environment variables

Create a `.env` file in the `backend/` directory with values such as:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h
```

If no values are provided, defaults are used:
- `PORT`: 5000
- `JWT_SECRET`: `your-secret-key-change-in-production`
- `JWT_EXPIRY`: 24h

## API Endpoints

### Authentication
- `POST /api/auth/register`
  - Body: `{ email, password, name }`
  - Returns token and user data
- `POST /api/auth/login`
  - Body: `{ email, password }`
  - Returns token and user data
- `GET /api/auth/verify`
  - Requires `Authorization: Bearer <token>`
  - Returns authenticated user info

### Movies
- `GET /api/movies`
- `GET /api/movies/:id`
- `POST /api/movies`
- `PUT /api/movies/:id`
- `DELETE /api/movies/:id`
- `PATCH /api/movies/:id/seats`

### Payments
- `POST /api/payments/process`
- `GET /api/payments/status/:paymentId`
- `GET /api/payments/health`

### Documentation
- `GET /api/docs`
- `GET /api/docs.json`

### Embedded movie viewer
- `GET /movie-viewer/:id`
  - Returns an HTML page for iframe embedding

## Data storage

- `backend/data/users.json` — stores registered users
- `backend/data/movies.json` — stores movie catalog and show data

## Security

- CORS is restricted to `http://localhost:3000`, `http://localhost:3001`, and the configured `FRONTEND_URL`
- Request payload size is limited to 10KB
- Security headers are applied for content type, XSS protection, CSP, and frame options

## Scripts

- `npm start` — run the server with `ts-node`
- `npm run dev` — run the server with `nodemon` for auto reload
- `npm run build` — compile TypeScript sources

## Notes

- This backend uses local JSON files, so it is intended for development and demonstration only.
- Ensure the frontend is configured to point at the backend API URL.
