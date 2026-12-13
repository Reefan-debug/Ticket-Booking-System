import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/event.service';
import {
  eventSchema,
  eventSearchSchema,
  seatsSchema,
  updateEventSchema,
} from '../validators/schemas';

const service = new EventService();

function asyncRoute(handler: (req: Request, res: Response) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res)).catch(next);
  };
}

export const create = asyncRoute(async (req, res) =>
  res.status(201).json(await service.create(eventSchema.parse(req.body))),
);

export const list = asyncRoute(async (_req, res) =>
  res.json(await service.list()),
);

export const search = asyncRoute(async (req, res) =>
  res.json(await service.search(eventSearchSchema.parse(req.query))),
);

export const update = asyncRoute(async (req, res) =>
  res.json(await service.update(req.params.id!, updateEventSchema.parse(req.body))),
);

export const remove = asyncRoute(async (req, res) =>
  res.json(await service.remove(req.params.id!)),
);

export const addSeats = asyncRoute(async (req, res) =>
  res.json(await service.addSeats(req.params.id!, seatsSchema.parse(req.body).seats)),
);
