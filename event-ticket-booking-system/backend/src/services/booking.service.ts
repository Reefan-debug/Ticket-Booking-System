import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { runSerializable } from './transaction';

export class BookingService {
  async book(userId: string, eventId: string, tickets: number) {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError(400, 'Tickets must be a whole number of at least 1', 'INVALID_TICKET_QUANTITY');
    }

    return runSerializable(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new AppError(404, 'Event not found', 'NOT_FOUND');
      }
      if (event.startsAt <= new Date()) {
        throw new AppError(409, 'This event has already started', 'EVENT_STARTED');
      }

      // The conditional update is the inventory guard: concurrent requests cannot
      // decrement below zero, even when they read the same initial seat count.
      const inventoryUpdate = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          startsAt: { gt: new Date() },
        },
        data: { seatsAvailable: { decrement: tickets } },
      });
      if (inventoryUpdate.count !== 1) {
        throw new AppError(409, 'Not enough seats available', 'INSUFFICIENT_SEATS');
      }

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          // Snapshot the ticket price so later event price edits do not alter history.
          totalPrice: event.ticketPrice * tickets,
        },
        include: { event: true },
      });
    });
  }

  async mine(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async cancel(userId: string, bookingId: string) {
    return runSerializable(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
      if (!booking) {
        throw new AppError(404, 'Booking not found', 'NOT_FOUND');
      }
      if (booking.userId !== userId) {
        throw new AppError(403, 'You cannot cancel another user’s booking', 'FORBIDDEN');
      }
      if (booking.status === 'CANCELLED') {
        throw new AppError(409, 'Booking has already been cancelled', 'ALREADY_CANCELLED');
      }
      if (booking.event.startsAt <= new Date()) {
        throw new AppError(
          409,
          'Bookings cannot be cancelled after the event starts',
          'EVENT_STARTED',
        );
      }

      // Conditional status transition ensures only one concurrent cancellation wins.
      const cancellation = await tx.booking.updateMany({
        where: { id: bookingId, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' },
      });
      if (cancellation.count !== 1) {
        throw new AppError(409, 'Booking has already been cancelled', 'ALREADY_CANCELLED');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      return { message: 'Booking cancelled', bookingId };
    });
  }
}
