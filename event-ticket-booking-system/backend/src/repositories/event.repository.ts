import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

type EventSearch = {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
};

export const eventRepository = {
  create: (data: Prisma.EventUncheckedCreateInput) => prisma.event.create({ data }),
  findById: (id: string) => prisma.event.findUnique({ where: { id } }),
  listUpcoming: () =>
    prisma.event.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: 'asc' },
    }),
  search: (query: EventSearch) =>
    prisma.event.findMany({
      where: {
        startsAt: {
          gt: new Date(),
          ...(query.from ? { gte: new Date(query.from) } : {}),
          ...(query.to ? { lte: new Date(query.to) } : {}),
        },
        ...(query.name ? { name: { contains: query.name, mode: 'insensitive' } } : {}),
        ...(query.venue ? { venue: { contains: query.venue, mode: 'insensitive' } } : {}),
        ...(query.category ? { category: { equals: query.category, mode: 'insensitive' } } : {}),
        ...(query.minPrice !== undefined || query.maxPrice !== undefined
          ? {
              ticketPrice: {
                ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
              },
            }
          : {}),
      },
      orderBy: { startsAt: 'asc' },
    }),
  update: (id: string, data: Prisma.EventUncheckedUpdateInput) =>
    prisma.event.update({ where: { id }, data }),
  delete: (id: string) => prisma.event.delete({ where: { id } }),
  countBookings: (eventId: string) => prisma.booking.count({ where: { eventId } }),
  addSeats: (id: string, seats: number) =>
    prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    }),
};
