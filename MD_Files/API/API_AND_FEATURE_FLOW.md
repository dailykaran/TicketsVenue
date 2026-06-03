# TicketsVenue API and Feature Flow

This document maps every major feature in TicketsVenue to the backend API endpoints and frontend implementation files.

## 1. Application Overview

TicketsVenue is a movie ticket booking app with the following feature areas:

- Authentication
- Movie browsing and details
- Seat selection and booking
- User details collection
- Payment processing
- Protected client routes
- Movie viewer iframe embedding

The backend is Express + TypeScript, and the frontend is React + TypeScript with Redux Toolkit.

---

## 2. Backend API Routes

### 2.1 Auth Routes

- `POST /api/auth/login`
  - File: `backend/src/routes/authRoutes.ts`
  - Controller: `backend/src/controllers/authController.ts`
  - Protected: No
  - Rate limited: Yes, `authLimiter` (5 requests / 15 minutes)
  - Request body: `{ email, password }`
  - Response: `{ token, user: { id, email, name } }`

- `POST /api/auth/register`
  - Same file/controller as login
  - Request body: `{ email, password, name }`
  - Response: `{ token, user }`

- `GET /api/auth/verify`
  - File: `backend/src/routes/authRoutes.ts`
  - Controller: `backend/src/controllers/authController.ts`
  - Protected: Yes via `backend/src/middleware/auth.ts`
  - Response: `{ user, message }`

### 2.2 Movies Routes

All movie routes are mounted under `/api` and protected using `authMiddleware`.

- `GET /api/movies`
  - Returns full movie list.
  - Controller: `backend/src/controllers/movieController.ts`

- `GET /api/movies/:id`
  - Returns a single movie by ID.

- `POST /api/movies`
  - Creates a movie.
  - Not currently used by the frontend, but implemented.

- `PUT /api/movies/:id`
  - Updates a movie record.

- `DELETE /api/movies/:id`
  - Deletes a movie.

- `PATCH /api/movies/:id/seats`
  - Updates booked seats for a showtime.
  - Request body: `{ seats, showtime }`
  - This is the seat booking sync endpoint.

### 2.3 Payment Routes

All payment routes are mounted under `/api/payments`.

- `POST /api/payments/process`
  - File: `backend/src/routes/paymentRoutes.ts`
  - Controller: `backend/src/controllers/paymentController.ts`
  - Protected: Yes
  - Rate limited: `paymentLimiter` (10 requests / minute)
  - Body: `{ amount, currency, cardNumber, cardHolder, expiryDate, cvv, movieId, seats, showtime }`
  - Response: `{ success, paymentId, amount, currency, status, message }`

- `GET /api/payments/status/:paymentId`
  - Returns a mock completed payment status.
  - Protected: Yes

- `GET /api/payments/health`
  - Public health check for the payment service.

### 2.4 Movie Viewer Embedding

- `GET /movie-viewer/:id`
  - Returns HTML with movie details for iframe embedding.
  - File: `backend/src/index.ts`

---

## 3. Backend Security and Middleware

### 3.1 authMiddleware

- File: `backend/src/middleware/auth.ts`
- Verifies JWT from `Authorization: Bearer <token>` header.
- Uses `backend/src/utils/jwt.ts` for token extraction and verification.

### 3.2 JWT Helper

- File: `backend/src/utils/jwt.ts`
- Uses `JWT_SECRET` and optional `JWT_EXPIRY`.
- `generateToken(payload)` signs user identity.
- `verifyToken(token)` returns decoded payload or null.

### 3.3 Rate Limiting

- `backend/src/middleware/rateLimiter.ts`
- Global limiter: 100 requests / minute
- Auth limiter: 5 requests / 15 minutes for login/register
- Payment limiter: 10 requests / minute for payment actions

### 3.4 CORS and Security Headers

- File: `backend/src/index.ts`
- CORS allowed origins: `http://localhost:3000`, `http://localhost:3001`, plus configured `FRONTEND_URL`
- Sets `X-Content-Type-Options`, `X-XSS-Protection`, `Strict-Transport-Security`, `X-Frame-Options`, and `Content-Security-Policy`
- Limits JSON payload size to `10kb`

---

## 4. Frontend API Client

- File: `frontend/src/api/client.ts`
- Creates `axios` instance with `baseURL` from `REACT_APP_API_URL` or `http://localhost:5000/api`
- Automatically attaches token from `localStorage` as `Authorization: Bearer <token>` on each request
- Handles 401 responses by clearing auth state and redirecting to `/auth`

> Important: `frontend/src/components/PaymentPage.tsx` does not use `apiClient` for `/payments/process` and therefore does not automatically attach the bearer token. That is a mismatch with backend protection.

---

## 5. Feature Documentation

### 5.1 Authentication Flow

#### 5.1.1 Login

- Component: `frontend/src/components/Login.tsx`
- Action: `loginUser` thunk in `frontend/src/store/authSlice.ts`
- API: `POST /api/auth/login`
- Backend checks stored users in `backend/data/users.json`
- On success:
  - stores `token` and `user` to `localStorage`
  - updates Redux state: `isAuthenticated = true`
  - user navigates to protected routes

#### 5.1.2 Register

- Component: `frontend/src/components/Register.tsx`
- Action: `registerUser` thunk in `frontend/src/store/authSlice.ts`
- API: `POST /api/auth/register`
- Backend validates email, password length, and uniqueness
- On success:
  - creates a hashed password entry in `backend/data/users.json`
  - returns JWT and user info
  - frontend stores token and user

#### 5.1.3 Token Verification

- Trigger: `frontend/src/App.tsx` on app load
- Action: `verifyToken` thunk in `frontend/src/store/authSlice.ts`
- API: `GET /api/auth/verify`
- Backend validates token via `authMiddleware`
- Success keeps the user authenticated, failure clears auth state

---

### 5.2 Movie Browsing and Details

#### 5.2.1 Movie List

- Component: `frontend/src/components/MovieList.tsx` or `MovieListWithIframe.tsx`
- Action: `fetchMovies` thunk in `frontend/src/store/movieSlice.ts`
- API: `GET /api/movies`
- Response: array of movies
- Movies are protected and require a valid JWT

#### 5.2.2 Movie Details

- Component: `frontend/src/components/MovieDetails.tsx`
- Action: `fetchMovieById(movieId)` thunk
- API: `GET /api/movies/:id`
- Displays movie info, price, showtimes, and seat availability

#### 5.2.3 Seat Selection

- Seat selection is handled inside `MovieDetails.tsx` and `SeatGridWrapper.tsx`
- User chooses a showtime and seat numbers
- Selected seats are stored locally in component state
- Before proceeding, the app refreshes the movie data with `fetchMovieById` and checks availability again

#### 5.2.4 Booking Preparation

- After choosing seats, the user navigates to `UserDetailsPage`
- Route state carries:
  - `movieTitle`
  - `selectedSeats`
  - `showtime`
  - `totalAmount`
  - `movieId`

---

### 5.3 User Details and Payment Flow

#### 5.3.1 User Details Page

- File: `frontend/src/components/UserDetailsPage.tsx`
- Collects customer data:
  - `firstName`, `lastName`, `email`, `phone`, `age`
- Validates format and data before allowing continue
- On successful form entry, navigates to `/payment` with `userDetails` appended to route state

#### 5.3.2 Payment Page

- File: `frontend/src/components/PaymentPage.tsx`
- Shows booking summary and payment form
- Local validation includes:
  - 16-digit card number
  - valid card holder name
  - `MM/YY` expiry format
  - 3- or 4-digit CVV
- Confirmation flow includes payment validation dialog and final confirmation dialog

#### 5.3.3 Payment Processing

- The app directly calls:
  - `POST ${apiUrl}/payments/process`
- The backend endpoint expects JWT authentication, but this frontend call currently does not send `Authorization`
- After successful payment, frontend dispatches `updateMovieSeats` to persist seat booking
- Payment success also generates a booking code and a receipt download feature

---

### 5.4 Seat Booking Sync

- Movie seat updates occur with:
  - `PATCH /api/movies/:id/seats`
- Frontend thunk: `updateMovieSeats` in `frontend/src/store/movieSlice.ts`
- Request body: `{ seats: bookedSeats, showtime }`
- Backend ensures:
  - seat IDs are numbers between 1 and 100
  - no duplicate seats
  - valid `HH:MM` showtime format
- Backend updates `showtimeSeats` in `backend/data/movies.json`
- The response returns the updated movie object

---

## 6. Feature-to-Endpoint Map

| Feature | Frontend Flow | Backend Endpoint | Protected | Notes |
|---|---|---|---|---|
| Login | `Login.tsx` → `loginUser` thunk | `POST /api/auth/login` | No | Rate limited |
| Register | `Register.tsx` → `registerUser` thunk | `POST /api/auth/register` | No | Rate limited |
| Verify auth | App load `verifyToken` | `GET /api/auth/verify` | Yes | Clears auth on failure |
| Movie list | `MovieList.tsx` | `GET /api/movies` | Yes | Uses axios client token |
| Movie detail | `MovieDetails.tsx` | `GET /api/movies/:id` | Yes | Loads showtimes and seats |
| Seat booking | `MovieDetails.tsx` → `UserDetailsPage.tsx` | N/A | N/A | Local route state until payment |
| Seat sync | `PaymentPage.tsx` via `updateMovieSeats` thunk | `PATCH /api/movies/:id/seats` | Yes | Requires token |
| Payment process | `PaymentPage.tsx` | `POST /api/payments/process` | Yes | Current frontend does not include auth token |
| Payment status | Not currently used by frontend | `GET /api/payments/status/:paymentId` | Yes | Mock completed status |
| Payment health | Not currently used by frontend | `GET /api/payments/health` | No | Public health check |
| Iframe viewer | Not currently used by frontend | `GET /movie-viewer/:id` | No | HTML response |

---

## 7. Potential Improvement / Bug Note

### Payment Authorization Mismatch

- `frontend/src/components/PaymentPage.tsx` calls `fetch(`${apiUrl}/payments/process`, ...)`
- It does not add `Authorization: Bearer <token>`
- Since `POST /api/payments/process` is protected by `authMiddleware`, this request will fail for authenticated users unless changed
- Recommended fix: use `apiClient.post('/payments/process', payload)` or manually include the token header from `localStorage`

### Frontend consistency

- The rest of the frontend uses `apiClient` with token injection
- Payment should be aligned with that intercepted client to avoid auth and error handling drift

---

## 8. Component / File Reference

- Backend
  - `backend/src/index.ts`
  - `backend/src/routes/authRoutes.ts`
  - `backend/src/routes/movieRoutes.ts`
  - `backend/src/routes/paymentRoutes.ts`
  - `backend/src/controllers/authController.ts`
  - `backend/src/controllers/movieController.ts`
  - `backend/src/controllers/paymentController.ts`
  - `backend/src/middleware/auth.ts`
  - `backend/src/middleware/rateLimiter.ts`
  - `backend/src/utils/jwt.ts`

- Frontend
  - `frontend/src/api/client.ts`
  - `frontend/src/store/authSlice.ts`
  - `frontend/src/store/movieSlice.ts`
  - `frontend/src/components/AuthPage.tsx`
  - `frontend/src/components/Login.tsx`
  - `frontend/src/components/Register.tsx`
  - `frontend/src/components/MovieList.tsx`
  - `frontend/src/components/MovieDetails.tsx`
  - `frontend/src/components/UserDetailsPage.tsx`
  - `frontend/src/components/PaymentPage.tsx`
  - `frontend/src/components/ProtectedRoute.tsx`
  - `frontend/src/App.tsx`

---

## 9. Summary

This document describes how every feature in TicketsVenue is connected to backend endpoints and frontend state flows.

The primary booking flow is:

1. User authenticates
2. User fetches movie list and selects a movie
3. User selects showtime and seats
4. User enters personal details
5. User pays via `/api/payments/process`
6. Seats are synced via `/api/movies/:id/seats`

If desired, this document can be extended to include an end-to-end diagram or sequence chart for the full booking workflow.
