# TicketsVenue Authentication System - Setup Guide

## Overview
This guide explains how to use the new authentication system with bearer token support for TicketsVenue.

## Features
- ✅ User Registration and Login
- ✅ Bearer Token Authentication (JWT)
- ✅ Protected Routes
- ✅ Persistent Session Management
- ✅ Password Hashing with bcrypt
- ✅ Open Source Dependencies (Express, React, Redux, Material-UI)

## Backend Setup

### Authentication Endpoints

#### 1. **Register User** (POST `/api/auth/register`)
Creates a new user account.

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1234567890",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### 2. **Login User** (POST `/api/auth/login`)
Authenticates user and returns bearer token.

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "password"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "demo@example.com",
    "name": "Demo User"
  }
}
```

#### 3. **Verify Token** (GET `/api/auth/verify`)
Validates the current bearer token.

**Request:**
```bash
curl -X GET http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "user": {
    "id": "1",
    "email": "demo@example.com",
    "name": "Demo User"
  },
  "message": "Token is valid"
}
```

### Using Bearer Tokens

All protected endpoints require a bearer token in the Authorization header:

```bash
curl -X GET http://localhost:5000/api/movies \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Demo User

The system comes with a demo user pre-configured:
- **Email:** demo@example.com
- **Password:** password

## Frontend Setup

### Login Screen

The login screen is available at `/auth` route and includes:
- Email input field
- Password input field with toggle visibility
- Form validation
- Loading states
- Error handling
- Link to registration page

### Registration Screen

The registration screen includes:
- Name input field
- Email input field
- Password input field with strength requirements
- Confirm password field
- Form validation
- Link to login page

### Authentication Flow

1. User navigates to `/auth`
2. User logs in or registers
3. Token is stored in localStorage
4. User is redirected to home page (`/`)
5. All subsequent requests include the bearer token
6. User can view account menu and logout

### Protected Routes

All main routes (/, /movie/:id, /user-details, /payment) are protected. Unauthenticated users are redirected to `/auth`.

### Using Authentication in Components

```typescript
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../store/authSlice';
import { RootState } from '../store/store';

function MyComponent() {
  const dispatch = useDispatch();
  const { user, token, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleLogin = async () => {
    const result = await dispatch(loginUser({
      email: 'user@example.com',
      password: 'password'
    })).unwrap();
  };

  if (!isAuthenticated) {
    return <p>Please login</p>;
  }

  return <p>Welcome {user?.name}!</p>;
}
```

### API Requests with Token

The token is automatically included in all requests made through the configured axios instance:

```typescript
import axios from 'axios';

const token = localStorage.getItem('token');
const response = await axios.get('http://localhost:5000/api/movies', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRY=24h
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Security Features

1. **Password Hashing:** Passwords are hashed using bcrypt with 10 salt rounds
2. **JWT Tokens:** Secure token-based authentication
3. **Token Expiry:** Tokens expire after 24 hours (configurable)
4. **CORS Protection:** Restricted to specific origins
5. **Header Security:** Security headers included in responses
6. **Bearer Token Format:** Uses standard Bearer token format

## File Structure

### Backend
```
backend/src/
├── controllers/
│   └── authController.ts          # Authentication logic
├── models/
│   └── User.ts                    # User type definitions
├── middleware/
│   └── auth.ts                    # Auth middleware
├── routes/
│   └── authRoutes.ts              # Auth endpoints
├── utils/
│   └── jwt.ts                     # JWT utilities
├── data/
│   └── users.json                 # User storage (demo)
└── index.ts                       # Main app file
```

### Frontend
```
frontend/src/
├── components/
│   ├── Login.tsx                  # Login screen
│   ├── Register.tsx               # Registration screen
│   ├── AuthPage.tsx               # Auth page container
│   └── ProtectedRoute.tsx         # Protected route wrapper
├── store/
│   ├── authSlice.ts               # Auth Redux slice
│   └── store.ts                   # Redux store
├── types/
│   └── auth.ts                    # Auth type definitions
└── App.tsx                        # Updated main app
```

## Running the Application

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

Both applications should now be running with authentication enabled!

## Open Source Stack

- **Backend:** Express.js, TypeScript, bcrypt, jsonwebtoken
- **Frontend:** React, Redux Toolkit, Material-UI, Axios, React Router
- **All packages used are open source (MIT, Apache 2.0, ISC licenses)**
