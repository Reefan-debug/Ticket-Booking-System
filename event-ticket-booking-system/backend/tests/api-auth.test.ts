import request from 'supertest';
import { app } from '../src/app';

describe('protected API routes', () => {
  it.each([
    ['GET', '/api/events'],
    ['GET', '/api/bookings/me'],
    ['POST', '/api/events/event-id/book'],
  ] as const)('%s %s rejects requests without a JWT', async (method, path) => {
    const pendingRequest = method === 'GET' ? request(app).get(path) : request(app).post(path);
    const response = await pendingRequest;
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('keeps the health endpoint public', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
