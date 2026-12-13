import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'USER' | 'ADMIN' };
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication required', 'UNAUTHORIZED'));
  }

  try {
    req.user = jwt.verify(authorization.slice(7), env.JWT_SECRET) as {
      id: string;
      role: 'USER' | 'ADMIN';
    };
    return next();
  } catch {
    return next(new AppError(401, 'Invalid or expired token', 'UNAUTHORIZED'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'ADMIN') {
    return next(new AppError(403, 'Administrator access required', 'FORBIDDEN'));
  }
  return next();
}
