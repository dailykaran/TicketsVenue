# Bearer Token Authentication - Quick Reference

## 🎯 TL;DR - Get Started in 2 Minutes

### Start Services
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend  
cd frontend && npm start
```

### Access App
- Open http://localhost:3000
- **Demo Credentials:**
  - Email: `demo@example.com`
  - Password: `password`

---

## 🔐 Bearer Token Basics

### What is a Bearer Token?
A token sent in the `Authorization` header with prefix "Bearer":
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token Lifecycle
1. **Get Token** → Login/Register
2. **Store Token** → localStorage
3. **Send Token** → Include in every request
4. **Verify Token** → Backend validates signature
5. **Expire Token** → After 24 hours, re-login needed

---

## 📡 API Endpoints

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

### Login User
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "demo@example.com",
  "password": "password"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "1", "email": "demo@example.com", "name": "Demo User" }
}
```

### Verify Token
```bash
GET /api/auth/verify
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 💻 Code Examples

### Using Fetch API
```typescript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'demo@example.com',
    password: 'password'
  })
});

const { token } = await response.json();
localStorage.setItem('token', token);

// Use token for API requests
const protected_response = await fetch('http://localhost:5000/api/movies', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

### Using Axios
```typescript
import axios from 'axios';

// Create instance with base config
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add token to all requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const { data } = await api.post('/auth/login', {
  email: 'demo@example.com',
  password: 'password'
});

localStorage.setItem('token', data.token);

// Make authenticated requests
const movies = await api.get('/movies');
```

### Using Redux (TicketsVenue)
```typescript
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../store/authSlice';

function Login() {
  const dispatch = useDispatch();
  const { token, user } = useSelector(state => state.auth);

  const handleLogin = async () => {
    await dispatch(loginUser({
      email: 'demo@example.com',
      password: 'password'
    }));
  };

  return <button onClick={handleLogin}>Login</button>;
}
```

---

## 🛡️ Security Headers

All responses include security headers:
```
X-Content-Type-Options: nosniff
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000
X-Frame-Options: DENY
Content-Security-Policy: ...
```

---

## ⚡ Common Patterns

### Automatic Token Refresh on 401
```typescript
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);
```

### Protected Routes
```typescript
<Route 
  path="/movies" 
  element={<ProtectedRoute><Movies /></ProtectedRoute>} 
/>
```

### Check Authentication Status
```typescript
const token = localStorage.getItem('token');
const isAuthenticated = !!token;
```

---

## 🚨 Error Responses

### 401 - No Token
```json
{ "message": "No token provided" }
```

### 401 - Invalid Token
```json
{ "message": "Invalid or expired token" }
```

### 400 - Missing Fields
```json
{ "message": "Email and password are required" }
```

### 409 - User Exists
```json
{ "message": "User already exists" }
```

---

## 📊 Token Structure

### Decoded JWT (Don't share this!)
```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "id": "1",
    "email": "demo@example.com",
    "name": "Demo User",
    "iat": 1706234567,
    "exp": 1706320967
  },
  "signature": "..."
}
```

**Payload fields:**
- `id` - User ID
- `email` - User email
- `name` - User name
- `iat` - Issued at timestamp
- `exp` - Expiration timestamp

---

## 🧪 Quick Test Commands

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"password"}'
```

### Copy token from response, then:

### Verify Token
```bash
curl -X GET http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer PASTE_TOKEN_HERE"
```

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123","name":"Test"}'
```

---

## 📁 File Reference

| File | Purpose |
|------|---------|
| `backend/src/controllers/authController.ts` | Login/Register logic |
| `backend/src/middleware/auth.ts` | Token validation |
| `backend/src/utils/jwt.ts` | JWT helpers |
| `frontend/src/store/authSlice.ts` | Redux auth state |
| `frontend/src/components/Login.tsx` | Login form |
| `frontend/src/api/client.ts` | Axios with interceptors |

---

## ✅ Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can login with demo@example.com / password
- [ ] Token appears in localStorage
- [ ] Can register new user
- [ ] Can logout
- [ ] Protected routes work
- [ ] Token sent with API requests
- [ ] 401 errors handled properly

---

## 🔗 Links

- [Full Auth Setup Guide](./AUTH_SETUP.md)
- [API Testing Guide](./API_TESTING_GUIDE.md)
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)

**That's it! You're ready to go! 🚀**
