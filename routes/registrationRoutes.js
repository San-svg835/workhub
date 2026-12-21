import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import {
  createRegistration,
  listMyRegistrations,
  getRegistration,
  cancelMyRegistration,
  verifyRegistration,
  checkInRegistration,
  listHostParticipants,
  exportHostParticipantsCSV
} from '../controllers/registrationController.js';

const router = express.Router();

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false
});

router.post('/', protect, requireRole('attendee'), bookingLimiter, createRegistration);
router.get('/my', protect, requireRole('attendee'), listMyRegistrations);
router.post('/:id/cancel', protect, requireRole('attendee'), cancelMyRegistration);

router.get('/host/participants', protect, requireRole('host', 'admin'), listHostParticipants);
router.get('/host/export', protect, requireRole('host', 'admin'), exportHostParticipantsCSV);
router.get('/verify/:registrationId', protect, requireRole('host', 'admin'), verifyRegistration);
router.post('/verify/:registrationId/checkin', protect, requireRole('host', 'admin'), checkInRegistration);

router.get('/:id', protect, getRegistration);

export default router;
