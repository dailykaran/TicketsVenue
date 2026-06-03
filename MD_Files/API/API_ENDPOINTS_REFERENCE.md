# TicketsVenue API Endpoints - After Security Fixes

## Summary

**Total Endpoints**: 11  
**Protected Endpoints**: 10 ✅  
**Public Endpoints**: 1  
**Rate Limited**: All endpoints  

---

## Authentication Endpoints

### `POST /api/auth/register`
- **Status**: 🔓 Public
- **Rate Limit**: 5 requests per 15 minutes
- **Purpose**: Register new user
- **Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```
- **Response**: `{ token, user: { id, email, name } }`

---

### `POST /api/auth/login`
- **Status**: 🔓 Public
- **Rate Limit**: 5 requests per 15 minutes
- **Purpose**: User login
- **Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Response**: `{ token, user: { id, email, name } }`

---

### `GET /api/auth/verify`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Verify if token is valid
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ user: { id, email, name }, message: "Token is valid" }`

---

## Movie Endpoints

### `GET /api/movies`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Get all movies
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `[ { id, title, description, duration, price, trailerUrl, showtimes, showtimeSeats } ]`

---

### `GET /api/movies/:id`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Get specific movie by ID
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ id, title, description, duration, price, trailerUrl, showtimes, showtimeSeats }`

---

### `POST /api/movies`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Create new movie
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "title": "Movie Title",
  "description": "Movie description",
  "duration": 120,
  "price": 250,
  "trailerUrl": "https://example.com/trailer.mp4",
  "showtimes": ["10:00", "14:00", "18:00"]
}
```
- **Response**: `{ id, title, description, ... }`

---

### `PUT /api/movies/:id`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Update movie details
- **Headers**: `Authorization: Bearer <token>`
- **Body**: (Any field to update)
```json
{
  "title": "Updated Title",
  "price": 300
}
```
- **Response**: `{ id, title, description, ... }`

---

### `DELETE /api/movies/:id`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Delete a movie
- **Headers**: `Authorization: Bearer <token>`
- **Response**: 204 No Content

---

### `PATCH /api/movies/:id/seats`
- **Status**: 🔒 Protected (Requires Bearer token)
- **Rate Limit**: General limit (100/min)
- **Purpose**: Update seat availability for a showtime
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "showtime": "14:00",
  "seats": [1, 2, 3, 4, 5]
}
```
- **Response**: `{ id, title, ..., showtimeSeats: [ { showtime, availableSeats, bookedSeats } ] }`

---

## Payment Endpoints

### `POST /api/payments/process` ⭐ NOW PROTECTED
- **Status**: 🔒 Protected (Requires Bearer token) **✅ FIXED**
- **Rate Limit**: 10 requests per minute
- **Purpose**: Process payment
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "amount": 1250,
  "currency": "inr",
  "cardNumber": "4532123456789010",
  "cardHolder": "John Doe",
  "expiryDate": "12/25",
  "cvv": "123",
  "movieId": 1,
  "seats": [1, 2, 3],
  "showtime": "14:00"
}
```
- **Response**: `{ success: true, paymentId, amount, currency, status, message }`

---

### `GET /api/payments/status/:paymentId` ⭐ NOW PROTECTED
- **Status**: 🔒 Protected (Requires Bearer token) **✅ FIXED**
- **Rate Limit**: 10 requests per minute
- **Purpose**: Check payment status
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ success: true, paymentId, status, message }`

---

### `GET /api/payments/health`
- **Status**: 🔓 Public
- **Rate Limit**: General limit (100/min)
- **Purpose**: Health check for payment service
- **Response**: `{ success: true, message: "Payment service is running on localhost", timestamp }`

---

## Rate Limiting Details

### Rate Limit Response Headers
Every response includes these headers:

```
RateLimit-Limit: 5
RateLimit-Remaining: 4
RateLimit-Reset: 1717414860
```

### When Rate Limited
You'll get a 429 (Too Many Requests) response:

```json
{
  "message": "Too many authentication attempts, please try again later"
}
```

### Rate Limit Tiers

| Endpoint Category | Limit | Window |
|---|---|---|
| Auth (login/register) | 5 | 15 minutes |
| Payments | 10 | 1 minute |
| Global | 100 | 1 minute |

---

## Authentication

### Getting a Token

1. **Register or Login**:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "password"
  }'
```

2. **Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123",
    "email": "demo@example.com",
    "name": "Demo User"
  }
}
```

### Using a Token

Include the token in the `Authorization` header:

```bash
curl -X GET http://localhost:5000/api/movies \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Token Expiration

- Default expiry: 24 hours
- Expired tokens return: 401 Unauthorized
- Re-login to get a new token

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Email and password are required"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid email or password"
}
```

### 404 Not Found
```json
{
  "message": "Movie not found"
}
```

### 409 Conflict
```json
{
  "message": "User already exists"
}
```

### 429 Too Many Requests
```json
{
  "message": "Too many authentication attempts, please try again later"
}
```

### 500 Server Error
```json
{
  "message": "Server error during login. Please contact support."
}
```

---

## Test Credentials

**Email**: `demo@example.com`  
**Password**: `password`

Or create a new account using the register endpoint.

---

## Environment Variables

```bash
PORT=5000
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRY=24h
FRONTEND_URL=http://localhost:3000
```

**Important**: `JWT_SECRET` must be set or the server will not start.

---

## Security Headers

All responses include:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

---

## CORS

The API allows requests from:
- `http://localhost:3000`
- `http://localhost:3001`
- Custom origins via `FRONTEND_URL` env var

---

## Feature Flow Overview

### Booking Flow
1. User registers or logs in via `POST /api/auth/register` or `POST /api/auth/login`
2. Frontend stores JWT in `localStorage`
3. App verifies token on load via `GET /api/auth/verify`
4. User views movies via `GET /api/movies`
5. User opens a movie detail page, fetching `GET /api/movies/:id`
6. User selects showtime and seats locally in `MovieDetails.tsx`
7. User enters personal details in `UserDetailsPage.tsx`
8. User confirms payment in `PaymentPage.tsx`
9. Frontend calls `POST /api/payments/process` to simulate payment
10. Frontend syncs seat booking with `PATCH /api/movies/:id/seats`

### Frontend-to-Backend Mapping
- Authentication: `frontend/src/store/authSlice.ts` → `backend/src/routes/authRoutes.ts`
- Movie list/details: `frontend/src/store/movieSlice.ts` → `backend/src/routes/movieRoutes.ts`
- Seat booking: `frontend/src/store/movieSlice.ts` / `PaymentPage.tsx` → `PATCH /api/movies/:id/seats`
- Payment: `frontend/src/components/PaymentPage.tsx` → `POST /api/payments/process`

### Important Note
The frontend uses the shared Axios client in `frontend/src/api/client.ts` to attach the JWT token automatically for most API calls. However, `PaymentPage.tsx` currently calls `/api/payments/process` with `fetch()` and does not include the token header automatically. This can cause 401 failures unless the request is changed to use `apiClient` or explicitly sends `Authorization: Bearer <token>`.

---

**Last Updated**: June 3, 2026  
**Version**: 1.0.0 (Secured)
