import express from 'express';
import {
  registerAttendee,
  registerHost,
  login,
  logout,
  me,
  updateProfile,
  changePassword,
  attendeeRegisterSchema,
  hostRegisterSchema,
  loginSchema
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/attendee/register', validateBody(attendeeRegisterSchema), registerAttendee);
router.post('/host/register', validateBody(hostRegisterSchema), registerHost);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', protect, me);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);

export default router;
