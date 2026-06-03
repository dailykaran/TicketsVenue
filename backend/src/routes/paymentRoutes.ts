import { Router } from 'express';
import {
  processPayment,
  getPaymentStatus,
  healthCheck
} from '../controllers/paymentController';
import { authMiddleware } from '../middleware/auth';
import { paymentLimiter } from '../middleware/rateLimiter';

const router = Router();

/**
 * POST /api/payments/process
 * Process a payment locally (no external service required)
 * 🔒 PROTECTED - Requires valid JWT token
 * 🔒 RATE LIMITED - 10 requests per minute
 * Body: { amount, currency, cardNumber, cardHolder, expiryDate, cvv, movieId, seats, showtime }
 * Returns: { success, paymentId, amount, currency, status, message }
 */
router.post('/process', authMiddleware, paymentLimiter, processPayment);

/**
 * GET /api/payments/status/:paymentId
 * Get the status of a payment
 * 🔒 PROTECTED - Requires valid JWT token
 * 🔒 RATE LIMITED - 10 requests per minute
 * Returns: { success, paymentId, status, message }
 */
router.get('/status/:paymentId', authMiddleware, paymentLimiter, getPaymentStatus);

/**
 * GET /api/payments/health
 * Health check for payment service (public endpoint, no rate limit)
 */
router.get('/health', healthCheck);

export default router;
