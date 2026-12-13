process.env.DATABASE_URL ??= 'postgresql://test:test@localhost:5432/event_booking_test?schema=public';
process.env.JWT_SECRET ??= 'test-only-secret-with-more-than-24-characters';
process.env.JWT_EXPIRES_IN ??= '1h';
process.env.CLIENT_URL ??= 'http://localhost:5173';
