import express, { Router } from 'express';
import { login, register, verify, listUsers, updateUserRole, deleteUser } from '../controllers/authController';
import { authMiddleware, requireAdmin } from '../middleware/auth';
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

/**
 * GET /api/auth/users
 * List users for admin access management
 */
router.get('/users', authMiddleware, requireAdmin, listUsers);

/**
 * PATCH /api/auth/users/:userId/role
 * Update a user's role
 * Request body: { role: 'user' | 'admin' }
 */
router.patch('/users/:userId/role', authMiddleware, requireAdmin, updateUserRole);

/**
 * DELETE /api/auth/users/:userId
 * Remove a user's login access
 */
router.delete('/users/:userId', authMiddleware, requireAdmin, deleteUser);

export default router;
