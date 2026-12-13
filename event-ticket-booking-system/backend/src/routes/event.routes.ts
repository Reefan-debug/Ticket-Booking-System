import { Router } from 'express';
import { book } from '../controllers/booking.controller';
import * as events from '../controllers/event.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/search', events.search);
router.post('/:id/book', book);
router.get('/', events.list);
router.post('/', requireAdmin, events.create);
router.put('/:id', requireAdmin, events.update);
router.delete('/:id', requireAdmin, events.remove);
router.post('/:id/add-seats', requireAdmin, events.addSeats);

export default router;
