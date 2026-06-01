# TicketsVenue Authentication - API Testing Guide

## Quick Start

### 1. Start Backend Server
```bash
cd backend
npm run dev
```
The server will run on `http://localhost:5000`

### 2. Start Frontend App
```bash
cd frontend
npm start
```
The app will run on `http://localhost:3000`

---

## Testing Authentication Endpoints

### Using Postman or Curl

#### Test 1: Login with Demo Account
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "password"
  }'
```

**Expected Response (200):**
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

#### Test 2: Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "MyPassword123",
    "name": "John Doe"
  }'
```

**Expected Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1706234567890",
    "email": "newuser@example.com",
    "name": "John Doe"
  }
}
```

#### Test 3: Verify Token
```bash
curl -X GET http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Expected Response (200):**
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

#### Test 4: Access Protected Endpoint without Token
```bash
curl -X GET http://localhost:5000/api/auth/verify
```

**Expected Response (401):**
```json
{
  "message": "No token provided"
}
```

---

## Testing via Frontend UI

### Login Flow
1. Open `http://localhost:3000`
2. You'll be redirected to `/auth` (login page)
3. Use demo credentials:
   - Email: `demo@example.com`
   - Password: `password`
4. Click "Sign In"
5. You should be logged in and redirected to home page

### Registration Flow
1. On login page, click "Create an account"
2. Fill in details:
   - Name: Your name
   - Email: Your email
   - Password: Min 6 characters
3. Confirm password
4. Click "Create Account"
5. New account created and automatically logged in

### Logout
1. Click user account menu (top right)
2. Click "Logout"
3. Token removed and redirected to login page

---

## Error Cases to Test

### Invalid Login Credentials
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "wrongpassword"
  }'
```

**Response (401):**
```json
{
  "message": "Invalid email or password"
}
```

### Duplicate Email Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "password",
    "name": "Someone Else"
  }'
```

**Response (409):**
```json
{
  "message": "User already exists"
}
```

### Missing Required Fields
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com"
  }'
```

**Response (400):**
```json
{
  "message": "Email and password are required"
}
```

### Invalid Email Format
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "notanemail",
    "password": "password",
    "name": "Test User"
  }'
```

**Response (400):**
```json
{
  "message": "Invalid email format"
}
```

### Short Password
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123",
    "name": "Test User"
  }'
```

**Response (400):**
```json
{
  "message": "Password must be at least 6 characters"
}
```

### Expired/Invalid Token
```bash
curl -X GET http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer invalid-token-here"
```

**Response (401):**
```json
{
  "message": "Invalid or expired token"
}
```

---

## Token Information

### Decode JWT Token

The token returned is a JWT that contains:
- **Header:** Algorithm and type
- **Payload:** User ID, email, name
- **Signature:** Verified on backend

You can decode tokens using [jwt.io](https://jwt.io) (for inspection only, never share your token!)

### Token Expiry
- Default expiry: 24 hours
- Controlled by `JWT_EXPIRY` in `.env`
- After expiry, re-login required

### Token Storage
- Stored in browser's `localStorage` as `token`
- Automatically sent with all API requests
- Cleared on logout or token expiration

---

## Using Bearer Token with API Requests

### Manual API Request
```typescript
const token = localStorage.getItem('token');

const response = await fetch('http://localhost:5000/api/movies', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Using Axios (Automatic)
```typescript
import apiClient from '../api/client';

// Token automatically included
const response = await apiClient.get('/movies');
```

### Using Redux Thunk
```typescript
import { loginUser } from '../store/authSlice';

const result = await dispatch(loginUser({
  email: 'demo@example.com',
  password: 'password'
})).unwrap();
```

---

## Security Best Practices

1. ✅ Passwords hashed with bcrypt (10 salt rounds)
2. ✅ Tokens signed with JWT secret
3. ✅ Tokens expire after 24 hours
4. ✅ Bearer token format (industry standard)
5. ✅ CORS restricted to allowed origins
6. ✅ Security headers included
7. ✅ Request payload size limited
8. ✅ Password validation (min 6 characters)
9. ✅ Email format validation
10. ✅ No sensitive data in token payload

---

## Frontend Components Overview

### Login Component (`components/Login.tsx`)
- Displays login form
- Password visibility toggle
- Form validation
- Demo credentials display
- Link to registration

### Register Component (`components/Register.tsx`)
- Displays registration form
- Password confirmation
- Form validation
- Password visibility toggle
- Link to login

### AuthPage Component (`components/AuthPage.tsx`)
- Container for login/register
- Handles switching between modes

### ProtectedRoute Component (`components/ProtectedRoute.tsx`)
- Wraps protected routes
- Redirects to `/auth` if not authenticated
- Shows loading state

---

## Redux Store Structure

### Auth Slice (`store/authSlice.ts`)
```typescript
{
  user: User | null,           // Logged in user
  token: string | null,        // Bearer token
  isLoading: boolean,          // Request in progress
  error: string | null,        // Error message
  isAuthenticated: boolean     // Auth status
}
```

### Actions
- `loginUser(credentials)` - Login user
- `registerUser(credentials)` - Register user
- `verifyToken()` - Verify current token
- `logout()` - Logout user
- `clearError()` - Clear error message

---

## Common Issues & Solutions

### Issue: "No token provided" error
**Solution:** Make sure you're logged in. Token should be in localStorage.

### Issue: "Invalid email format" during registration
**Solution:** Email must contain @ and a domain (e.g., user@example.com)

### Issue: CORS error
**Solution:** Make sure backend is running on port 5000 and frontend on port 3000, and `.env` files are configured correctly.

### Issue: Token not being sent with requests
**Solution:** Check that token is in localStorage and axios interceptor is configured (see `api/client.ts`).

### Issue: "User already exists"
**Solution:** Use a different email or reset the database by deleting `backend/src/data/users.json`.

---

## Environment Setup Checklist

- [ ] Backend `.env` file created with JWT_SECRET
- [ ] Frontend `.env` file created with REACT_APP_API_URL
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend running on port 5000 (`npm run dev`)
- [ ] Frontend running on port 3000 (`npm start`)
- [ ] Can login with demo@example.com / password
- [ ] Can register new user
- [ ] Can logout and redirect to login
- [ ] Protected routes working

---

## Next Steps

1. Integrate authentication with movie/payment endpoints
2. Add role-based access control (admin/user)
3. Implement refresh tokens for extended sessions
4. Add email verification
5. Implement password reset functionality
6. Add rate limiting for login attempts
7. Implement 2FA (Two-Factor Authentication)

---

## Support

For issues or questions, check:
- [AUTH_SETUP.md](./AUTH_SETUP.md) - Complete setup guide
- Backend logs: `npm run dev`
- Frontend console: Open DevTools (F12)
- Network tab: Check API requests and responses
