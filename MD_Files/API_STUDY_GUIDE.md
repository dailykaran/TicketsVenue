# TicketsVenue API Study Guide

## Table of Contents
1. [Overview](#overview)
2. [Setup & Configuration](#setup--configuration)
3. [Security Features](#security-features)
4. [Movie API Endpoints](#movie-api-endpoints)
5. [Payment API Endpoints](#payment-api-endpoints)
6. [Data Models](#data-models)
7. [Request/Response Examples](#requestresponse-examples)
8. [Error Handling](#error-handling)
9. [Testing Guide](#testing-guide)

---

## Overview

**TicketsVenue** is a full-stack movie ticketing platform with a TypeScript/Express.js backend and React frontend. The API manages movie listings, showtimes, seat reservations, and payment processing.

### Key Technologies
- **Backend**: Express.js, TypeScript, Node.js
- **Frontend**: React, TypeScript, Redux
- **Database**: JSON file-based (no external database)
- **Payment System**: Local mock payment processor (no external service required)

### API Base URL
```
http://localhost:5000/api
```

> Default backend port is `5000`. If you override the port with `PORT=3001`, update requests accordingly.

### CORS Configuration
- Allowed origins: `http://localhost:3000`, `http://localhost:3001`, and any origin set with `FRONTEND_URL`
- Credentials: Enabled
- Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS
- Headers: Content-Type, Authorization

---

## Setup & Configuration

### Prerequisites
- Node.js v16+
- npm or yarn

### Installation

**Backend Setup**
```bash
cd backend
npm install
```

**Frontend Setup**
```bash
cd frontend
npm install
```

### Running the Application

**Start Backend**
```bash
cd backend
npm start          # Production mode (ts-node)
npm run dev        # Development mode (with nodemon auto-reload)
```

The backend listens on `http://localhost:5000` by default unless `PORT` is set in your environment.

**Start Frontend**
```bash
cd frontend
npm start
```

**Build Backend**
```bash
cd backend
npm run build
```

---

## Security Features

The TicketsVenue API implements multiple security layers:

### 🔒 CORS Protection
- Restricted to whitelisted origins
- Credentials enabled
- Specific HTTP methods allowed

### 🔒 Request Size Limiting
- JSON payload limit: 10KB
- URL-encoded payload limit: 10KB
- Prevents large payload attacks

### 🔒 Security Headers
```
X-Content-Type-Options: nosniff          # Prevent MIME sniffing
X-XSS-Protection: 0                      # XSS protection disabled (modern browsers)
Strict-Transport-Security: max-age=31536000  # HSTS enforcement
X-Frame-Options: DENY/SAMEORIGIN         # Clickjacking prevention
Content-Security-Policy: ...             # CSP for script execution control
```

### 🔒 Input Validation
- **Movie ID**: Must be positive integer
- **Movie Data**: Type checking for all fields
- **Card Data**: Length validation for card number (13-19 digits) and CVV (3-4 digits)
- **Amount**: Must be positive number
- **Required Fields**: All mandatory fields validated

### 🔒 HTML Escaping
- Special characters escaped in iframe-embedded movie viewer
- Prevents XSS attacks in dynamically rendered HTML

---

## Movie API Endpoints

### Base URL: `/api/movies`

#### 1. Get All Movies
```
GET /api/movies
```
**Response**: Array of all movies
```json
[
  {
    "id": 1,
    "title": "The Matrix",
    "description": "A computer programmer discovers...",
    "duration": 136,
    "price": 250,
    "trailerUrl": "https://youtube.com/...",
    "showtimes": ["10:00 AM", "2:00 PM", "6:00 PM"],
    "showtimeSeats": [
      {
        "showtime": "10:00 AM",
        "availableSeats": [1, 2, 3, 4, 5],
        "bookedSeats": [6, 7, 8]
      }
    ]
  }
]
```

#### 2. Get Specific Movie
```
GET /api/movies/:id
```
**Parameters**: 
- `id` (number): Movie ID

**Response**: Single movie object (same structure as above)

**Error Responses**:
```json
{ "message": "Invalid movie ID" }           // Status 400
{ "message": "Movie not found" }            // Status 404
```

#### 3. Create Movie
```
POST /api/movies
```
**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "Inception",
  "description": "A thief who steals corporate secrets...",
  "duration": 148,
  "price": 300,
  "trailerUrl": "https://youtube.com/watch?v=...",
  "showtimes": ["11:00 AM", "3:30 PM", "7:00 PM"]
}
```

**Response** (Status 201):
```json
{
  "id": 2,
  "title": "Inception",
  "description": "A thief who steals corporate secrets...",
  "duration": 148,
  "price": 300,
  "trailerUrl": "https://youtube.com/watch?v=...",
  "showtimes": ["11:00 AM", "3:30 PM", "7:00 PM"],
  "showtimeSeats": []
}
```

**Validation Rules**:
- `title`: Non-empty string (required)
- `description`: Non-empty string (required)
- `duration`: Number between 1-500 minutes (required)
- `price`: Number between 0-10000 (required)
- `trailerUrl`: Valid HTTP/HTTPS URL (required)
- `showtimes`: Non-empty array (required)

**Error Response** (Status 400):
```json
{
  "message": "Validation failed",
  "errors": [
    "Title is required and must be a non-empty string",
    "Duration must be a positive number less than 500"
  ]
}
```

#### 4. Update Movie
```
PUT /api/movies/:id
```
**Parameters**: 
- `id` (number): Movie ID

**Request Body** (all fields optional):
```json
{
  "title": "Inception (2010)",
  "price": 350,
  "showtimes": ["10:00 AM", "2:00 PM", "6:00 PM", "9:00 PM"]
}
```

**Response**: Updated movie object

**Validation**: Same rules as create movie (for provided fields)

#### 5. Delete Movie
```
DELETE /api/movies/:id
```
**Parameters**: 
- `id` (number): Movie ID

**Response** (Status 204): No content

**Error Responses**:
```json
{ "message": "Invalid movie ID" }           // Status 400
{ "message": "Movie not found" }            // Status 404
```

#### 6. Update Movie Seats (Reserve Seats)
```
PATCH /api/movies/:id/seats
```
**Parameters**: 
- `id` (number): Movie ID

**Request Body**:
```json
{
  "showtime": "14:00",
  "seats": [5, 6, 7, 8]
}
```

**Validation**:
- `seats` must be an array of numbers
- Each seat number must be between `1` and `100`
- Duplicate seat numbers are not allowed
- `showtime` must use `HH:MM` 24-hour format

**Response**: Updated movie object with updated seat inventory and booked seats

#### 7. Movie Viewer Page
```
GET /movie-viewer/:id
```
**Parameters**:
- `id` (number): Movie ID

**Response**: An HTML page with movie details and safe iframe-compatible rendering.

---

## Auth API Endpoints

### Base URL: `/api/auth`

#### 1. Register User
```
POST /api/auth/register
```
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Jane Doe"
}
```
**Validation**:
- `email` must be a valid email format
- `password` must be at least 6 characters
- `name` is required

**Response** (Status 201):
```json
{
  "token": "<jwt-token>",
  "user": {
    "id": "<user-id>",
    "email": "user@example.com",
    "name": "Jane Doe"
  }
}
```

**Error Responses**:
```json
{ "message": "Email, password, and name are required" } // Status 400
{ "message": "Invalid email format" }                  // Status 400
{ "message": "Password must be at least 6 characters" } // Status 400
{ "message": "User already exists" }                   // Status 409
```

#### 2. Login User
```
POST /api/auth/login
```
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response** (Status 200):
```json
{
  "token": "<jwt-token>",
  "user": {
    "id": "<user-id>",
    "email": "user@example.com",
    "name": "Jane Doe"
  }
}
```

**Error Responses**:
```json
{ "message": "Email and password are required" }         // Status 400
{ "message": "Invalid email or password" }              // Status 401
```

#### 3. Verify Token
```
GET /api/auth/verify
```
**Headers**:
```
Authorization: Bearer <token>
```
**Response**: Validated user profile and message.

> Note: Movie management endpoints are still publicly accessible in this implementation. Auth routes are available for frontend authentication and token verification.

---

## Payment API Endpoints

### Base URL: `/api/payments`

#### 1. Process Payment
```
POST /api/payments/process
```

**Request Body**:
```json
{
  "amount": 1000,
  "currency": "inr",
  "cardNumber": "4532 1234 5678 9010",
  "cardHolder": "John Doe",
  "expiryDate": "12/25",
  "cvv": "123",
  "movieId": 1,
  "seats": [5, 6, 7],
  "showtime": "2:00 PM"
}
```

**Response** (Status 200 - Success):
```json
{
  "success": true,
  "paymentId": "PAY-1702234567890-ABC123XYZ",
  "amount": 1000,
  "currency": "inr",
  "status": "completed",
  "message": "Payment processed successfully!"
}
```

**Response** (Status 400 - Failed):
```json
{
  "success": false,
  "paymentId": "PAY-1702234567890-ABC123XYZ",
  "amount": 1000,
  "currency": "inr",
  "status": "failed",
  "message": "Payment declined. Please use a valid test card."
}
```

**Notes**:
- `currency` is optional and defaults to `inr`.
- The local processor returns `status: "completed"` for all accepted payments.
- Because this is a mock payment service, `GET /api/payments/status/:paymentId` will return a successful `completed` status for valid requests.

**Validation Rules**:
- `amount`: Must be positive number (required)
- `cardNumber`: 13-19 digits (required)
- `cardHolder`: Non-empty string (required)
- `expiryDate`: Format MM/YY (required)
- `cvv`: 3-4 digits (required)
- `movieId`: Valid movie ID (required)
- `seats`: Array of seat numbers (required)
- `showtime`: Valid showtime string (required)

**Error Responses** (Status 400):
```json
{ "success": false, "message": "Invalid amount. Must be a positive number." }
{ "success": false, "message": "All card details are required" }
{ "success": false, "message": "Invalid card number" }
{ "success": false, "message": "Invalid CVV" }
```

**Test Cards**:
- **Valid cards**: Any card number not starting with '0' (e.g., 4532123456789010)
- **Declined cards**: Cards starting with '0' (e.g., 0123456789012)

#### 2. Get Payment Status
```
GET /api/payments/status/:paymentId
```

**Parameters**:
- `paymentId` (string): Payment ID from process payment response

**Response**:
```json
{
  "success": true,
  "paymentId": "PAY-1702234567890-ABC123XYZ",
  "status": "completed",
  "message": "Payment retrieved successfully"
}
```

**Error Response** (Status 400):
```json
{ "success": false, "message": "Payment ID is required" }
```

#### 3. Health Check
```
GET /api/payments/health
```

**Response**:
```json
{
  "success": true,
  "message": "Payment service is running on localhost",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## Data Models

### Movie Model

```typescript
interface ShowtimeSeats {
  showtime: string;
  availableSeats: number[];
  bookedSeats: number[];
}

interface Movie {
  id: number;                    // Unique identifier
  title: string;                 // Movie title
  description: string;           // Movie synopsis
  duration: number;              // Duration in minutes
  price: number;                 // Ticket price in currency units
  trailerUrl: string;            // URL to trailer video
  showtimes: string[];           // Array of showtime strings (e.g., "2:00 PM")
  showtimeSeats: ShowtimeSeats[]; // Seat information per showtime
}
```

### Payment Request Model

```typescript
interface PaymentRequest {
  amount: number;      // Payment amount
  currency?: string;   // Currency code (default: 'inr')
  cardNumber: string;  // Credit/debit card number
  cardHolder: string;  // Cardholder name
  expiryDate: string;  // Card expiry (MM/YY format)
  cvv: string;         // Card security code
  movieId: number;     // Movie being purchased for
  seats: number[];     // Seat numbers
  showtime: string;    // Selected showtime
}
```

### Payment Response Model

```typescript
interface PaymentResponse {
  success: boolean;    // Payment success status
  paymentId: string;   // Unique payment identifier
  amount: number;      // Payment amount processed
  currency: string;    // Currency used
  status: string;      // Payment status ('completed' or 'failed')
  message: string;     // Response message
}
```

---

## Request/Response Examples

### Example 1: Complete Movie Booking Flow

**Step 1: Get All Movies**
```bash
curl -X GET http://localhost:5000/api/movies
```

**Step 2: Get Specific Movie**
```bash
curl -X GET http://localhost:5000/api/movies/1
```

**Step 3: Process Payment**
```bash
curl -X POST http://localhost:5000/api/payments/process \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 750,
    "currency": "inr",
    "cardNumber": "4532 1234 5678 9010",
    "cardHolder": "Alice Johnson",
    "expiryDate": "12/25",
    "cvv": "123",
    "movieId": 1,
    "seats": [5, 6, 7],
    "showtime": "2:00 PM"
  }'
```

**Step 4: Check Payment Status**
```bash
curl -X GET http://localhost:5000/api/payments/status/PAY-1702234567890-ABC123XYZ
```

**Step 5: Update Movie Seats**
```bash
curl -X PATCH http://localhost:5000/api/movies/1/seats \
  -H "Content-Type: application/json" \
  -d '{
    "showtime": "2:00 PM",
    "seats": [5, 6, 7]
  }'
```

### Example 2: Create New Movie (Admin Function)

```bash
curl -X POST http://localhost:5000/api/movies \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Oppenheimer",
    "description": "The story of American scientist J. Robert Oppenheimer...",
    "duration": 180,
    "price": 350,
    "trailerUrl": "https://www.youtube.com/watch?v=uYPbbksJxIg",
    "showtimes": ["9:00 AM", "1:00 PM", "5:00 PM", "9:00 PM"]
  }'
```

### Example 3: Update Movie (Admin Function)

```bash
curl -X PUT http://localhost:5000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 400,
    "showtimes": ["10:00 AM", "2:00 PM", "6:00 PM", "10:00 PM"]
  }'
```

### Example 4: Delete Movie (Admin Function)

```bash
curl -X DELETE http://localhost:5000/api/movies/1
```

---

## Error Handling

### HTTP Status Codes

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | OK - Request successful | GET /api/movies |
| 201 | Created - Resource created | POST /api/movies |
| 400 | Bad Request - Invalid input | Missing required field |
| 404 | Not Found - Resource not found | Invalid movie ID |
| 500 | Server Error - Internal error | Unexpected exception |

### Error Response Format

```json
{
  "message": "Error description",
  "errors": ["Specific error 1", "Specific error 2"]
}
```

### Common Error Scenarios

**1. Invalid Movie ID**
```
Request: GET /api/movies/abc
Response Status: 400
Response: { "message": "Invalid movie ID" }
```

**2. Movie Not Found**
```
Request: GET /api/movies/999
Response Status: 404
Response: { "message": "Movie not found" }
```

**3. Validation Error on Create**
```
Request: POST /api/movies
Body: { "title": "", "duration": -5 }
Response Status: 400
Response: {
  "message": "Validation failed",
  "errors": [
    "Title is required and must be a non-empty string",
    "Duration must be a positive number less than 500"
  ]
}
```

**4. Invalid Payment Amount**
```
Request: POST /api/payments/process
Body: { "amount": -100, ... }
Response Status: 400
Response: { 
  "success": false,
  "message": "Invalid amount. Must be a positive number." 
}
```

**5. Server Error**
```
Response Status: 500
Response: { "message": "Error fetching movies" }
```

---

## Testing Guide

### Prerequisites for Testing
- Backend running on `http://localhost:5000`
- curl or Postman installed

### Test Suite

#### Test 1: Get All Movies (Should Pass)
```bash
curl -X GET http://localhost:5000/api/movies
# Expected: Array of movies (Status 200)
```

#### Test 2: Get Valid Movie (Should Pass)
```bash
curl -X GET http://localhost:5000/api/movies/1
# Expected: Single movie object (Status 200)
```

#### Test 3: Get Invalid Movie ID (Should Fail)
```bash
curl -X GET http://localhost:5000/api/movies/invalid
# Expected: "Invalid movie ID" (Status 400)
```

#### Test 4: Get Non-existent Movie (Should Fail)
```bash
curl -X GET http://localhost:5000/api/movies/999
# Expected: "Movie not found" (Status 404)
```

#### Test 5: Create Valid Movie (Should Pass)
```bash
curl -X POST http://localhost:5000/api/movies \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Movie",
    "description": "Test Description",
    "duration": 120,
    "price": 250,
    "trailerUrl": "https://www.youtube.com/watch?v=test",
    "showtimes": ["2:00 PM", "6:00 PM"]
  }'
# Expected: Created movie object with new ID (Status 201)
```

#### Test 6: Create Movie with Missing Fields (Should Fail)
```bash
curl -X POST http://localhost:5000/api/movies \
  -H "Content-Type: application/json" \
  -d '{ "title": "Test" }'
# Expected: Validation errors (Status 400)
```

#### Test 7: Update Movie (Should Pass)
```bash
curl -X PUT http://localhost:5000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{ "price": 400, "title": "Updated Title" }'
# Expected: Updated movie object (Status 200)
```

#### Test 8: Delete Movie (Should Pass)
```bash
curl -X DELETE http://localhost:5000/api/movies/1
# Expected: No content (Status 204)
```

#### Test 9: Process Valid Payment (Should Pass)
```bash
curl -X POST http://localhost:5000/api/payments/process \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500,
    "currency": "inr",
    "cardNumber": "4532123456789010",
    "cardHolder": "John Doe",
    "expiryDate": "12/25",
    "cvv": "123",
    "movieId": 1,
    "seats": [5, 6, 7],
    "showtime": "2:00 PM"
  }'
# Expected: Success with paymentId (Status 200)
```

#### Test 10: Process Payment with Invalid Card (Should Fail)
```bash
curl -X POST http://localhost:5000/api/payments/process \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500,
    "currency": "inr",
    "cardNumber": "0123456789012",
    "cardHolder": "John Doe",
    "expiryDate": "12/25",
    "cvv": "123",
    "movieId": 1,
    "seats": [5, 6, 7],
    "showtime": "2:00 PM"
  }'
# Expected: Payment declined message (Status 400)
```

#### Test 11: Get Payment Status (Should Pass)
```bash
curl -X GET http://localhost:5000/api/payments/status/PAY-1702234567890-ABC123XYZ
# Expected: Payment status (Status 200)
```

#### Test 12: Health Check (Should Pass)
```bash
curl -X GET http://localhost:5000/api/payments/health
# Expected: Health status with timestamp (Status 200)
```

### Using Postman

1. Import the endpoints into Postman collections
2. Set base URL: `http://localhost:5000/api`
3. Create environment variables for `paymentId`, `movieId`
4. Run test suite in sequence

---

## Quick Reference

### All Endpoints Summary

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/movies` | List all movies | No |
| GET | `/api/movies/:id` | Get movie details | No |
| POST | `/api/movies` | Create movie | No |
| PUT | `/api/movies/:id` | Update movie | No |
| DELETE | `/api/movies/:id` | Delete movie | No |
| PATCH | `/api/movies/:id/seats` | Reserve seats | No |
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/verify` | Verify user token | Yes |
| POST | `/api/payments/process` | Process payment | No |
| GET | `/api/payments/status/:paymentId` | Check payment status | No |
| GET | `/api/payments/health` | Health check | No |
| GET | `/api/docs` | Swagger UI API docs | No |
| GET | `/api/docs.json` | Raw Swagger document | No |

*Note: Authentication is supported for token verification, but movie CRUD endpoints are currently not enforced by auth middleware.

### Default Values

| Field | Default | Example |
|-------|---------|---------|
| Currency | 'inr' | USD, EUR, GBP |
| Seat Booking Status | Not booked | Seats array stored |
| Payment Status | 'completed' or 'failed' | See payment response |

---

## Architecture Overview

```
Backend (Express.js)
├── Routes
│   ├── movieRoutes.ts
│   └── paymentRoutes.ts
├── Controllers
│   ├── movieController.ts
│   └── paymentController.ts
├── Models
│   └── Movie.ts
├── Data
│   └── movies.json (File-based DB)
└── index.ts (Express app setup)
```

---

## Additional Resources

- **Express.js Docs**: https://expressjs.com/
- **TypeScript Docs**: https://www.typescriptlang.org/docs/
- **CORS Documentation**: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
- **RESTful API Best Practices**: https://restfulapi.net/

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Status**: Production Ready ✓

