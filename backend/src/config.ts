import dotenv from 'dotenv';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('❌ CRITICAL: JWT_SECRET environment variable is not set. Please configure it in your .env file.');
  process.exit(1);
}

export const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';
export const FRONTEND_URL = process.env.FRONTEND_URL || '';
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
export const ADMIN_NAME = process.env.ADMIN_NAME || 'TicketsVenue Admin';
