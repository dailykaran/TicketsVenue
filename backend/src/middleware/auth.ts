import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractToken } from '../utils/jwt';
import { TokenPayload } from '../models/User';
import { getUsers } from '../utils/userStore';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (!token) {
      res.status(401).json({ message: 'No token provided' });
      return;
    }

    const tokenUser = verifyToken(token);
    if (!tokenUser) {
      res.status(401).json({ message: 'Invalid or expired token' });
      return;
    }

    const persistedUser = getUsers().find((user) => user.id === tokenUser.id);
    if (!persistedUser) {
      res.status(401).json({ message: 'User account no longer exists' });
      return;
    }

    req.user = {
      id: persistedUser.id,
      email: persistedUser.email,
      name: persistedUser.name,
      role: persistedUser.role,
    };
    next();
  } catch (error) {
    res.status(500).json({ message: 'Authentication error' });
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' });
    return;
  }

  next();
};
