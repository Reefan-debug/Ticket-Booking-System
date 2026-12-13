import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';
import { eventRepository } from '../repositories/event.repository';

type EventInput = {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
};

type EventSearch = {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
};

export class EventService {
  private rethrowDuplicateCode(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new AppError(409, 'An event with this code already exists', 'DUPLICATE_EVENT_CODE');
    }
  }

  async create(data: EventInput) {
    try {
      return await eventRepository.create({ ...data, startsAt: new Date(data.startsAt) });
    } catch (error) {
      this.rethrowDuplicateCode(error);
      throw error;
    }
  }

  list() {
    return eventRepository.listUpcoming();
  }

  search(query: EventSearch) {
    return eventRepository.search(query);
  }

  async update(id: string, data: Partial<EventInput>) {
    if (!(await eventRepository.findById(id))) {
      throw new AppError(404, 'Event not found', 'NOT_FOUND');
    }
    const updateData: Prisma.EventUncheckedUpdateInput = {
      ...data,
      ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}),
    };
    try {
      return await eventRepository.update(id, updateData);
    } catch (error) {
      this.rethrowDuplicateCode(error);
      throw error;
    }
  }

  async remove(id: string) {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw new AppError(404, 'Event not found', 'NOT_FOUND');
    }

    const bookingCount = await eventRepository.countBookings(id);
    if (bookingCount > 0) {
      throw new AppError(
        409,
        'Cannot delete an event that has bookings',
        'EVENT_HAS_BOOKINGS',
      );
    }

    await eventRepository.delete(id);
    return { message: 'Event deleted' };
  }

  async addSeats(id: string, seats: number) {
    if (!(await eventRepository.findById(id))) {
      throw new AppError(404, 'Event not found', 'NOT_FOUND');
    }
    return eventRepository.addSeats(id, seats);
  }
}
