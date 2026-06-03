import express, { Router } from 'express';
import { login, register, verify } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router: Router = express.Router();

/**
 * POST /api/auth/login
 * Login with email and password
 * 🔒 RATE LIMITED - 5 requests per 15 minutes
 * Request body: { email: string, password: string }
 * Response: { token: string, user: { id, email, name } }
 */
router.post('/login', authLimiter, login);

/**
 * POST /api/auth/register
 * Register a new user
 * 🔒 RATE LIMITED - 5 requests per 15 minutes
 * Request body: { email: string, password: string, name: string }
 * Response: { token: string, user: { id, email, name } }
 */
router.post('/register', authLimiter, register);

/**
 * GET /api/auth/verify
 * Verify current token (requires Bearer token)
 * Headers: Authorization: Bearer <token>
 * Response: { user: { id, email, name }, message: string }
 */
router.get('/verify', authMiddleware, verify);

export default router;
