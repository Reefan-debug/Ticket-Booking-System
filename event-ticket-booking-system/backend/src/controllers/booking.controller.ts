import { NextFunction, Request, Response } from 'express';
import { BookingService } from '../services/booking.service';
import { ticketsSchema } from '../validators/schemas';

const service = new BookingService();

function asyncRoute(handler: (req: Request, res: Response) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res)).catch(next);
  };
}

export const book = asyncRoute(async (req, res) =>
  res.status(201).json(
    await service.book(req.user!.id, req.params.id!, ticketsSchema.parse(req.body).tickets),
  ),
);

export const mine = asyncRoute(async (req, res) =>
  res.json(await service.mine(req.user!.id)),
);

export const cancel = asyncRoute(async (req, res) =>
  res.json(await service.cancel(req.user!.id, req.params.id!)),
);
