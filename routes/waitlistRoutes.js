import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import {
  joinWorkshopWaitlist,
  listMyWaitlist,
  acceptWaitlist,
  removeWaitlist,
  listWorkshopWaitlist
} from '../controllers/waitlistController.js';

const router = express.Router();

router.get('/my', protect, requireRole('attendee'), listMyWaitlist);
router.post('/:workshopId', protect, requireRole('attendee'), joinWorkshopWaitlist);
router.post('/:id/accept', protect, requireRole('attendee'), acceptWaitlist);
router.delete('/:id', protect, requireRole('attendee'), removeWaitlist);
router.get('/workshop/:workshopId', protect, requireRole('host', 'admin'), listWorkshopWaitlist);

export default router;
