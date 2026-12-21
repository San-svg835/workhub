import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import {
  getAttendeeDashboard,
  getHostDashboard,
  getAdminDashboard
} from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/attendee', protect, requireRole('attendee'), getAttendeeDashboard);
router.get('/host', protect, requireRole('host', 'admin'), getHostDashboard);
router.get('/admin', protect, requireRole('admin'), getAdminDashboard);

export default router;
