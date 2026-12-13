import { Router } from 'express';
import * as bookings from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/me', bookings.mine);
router.post('/:id/cancel', bookings.cancel);

export default router;
