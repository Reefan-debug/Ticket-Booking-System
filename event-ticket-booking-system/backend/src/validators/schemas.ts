import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.email().transform((email) => email.toLowerCase()),
  password: z.string().min(1),
});

export const eventSchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(2).max(150),
  venue: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  startsAt: z.iso.datetime(),
  ticketPrice: z.number().int().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
});

export const updateEventSchema = eventSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required');

export const ticketsSchema = z.object({
  tickets: z.number().int().min(1),
});

export const seatsSchema = z.object({
  seats: z.number().int().min(1),
});

export const eventSearchSchema = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.string().optional(),
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
});
