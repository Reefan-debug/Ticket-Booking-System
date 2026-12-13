import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { loginSchema, registerSchema } from '../validators/schemas';

const service = new AuthService();

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(201).json(await service.register(registerSchema.parse(req.body)));
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await service.login(loginSchema.parse(req.body)));
  } catch (error) {
    next(error);
  }
}
