import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import {
  listUsers,
  updateUserStatus,
  listAdminWorkshops,
  reviewWorkshop,
  listAllRegistrations,
  listDiscoveredEvents,
  updateDiscoveredEvent,
  deleteDiscoveredEvent,
  triggerSync,
  listSyncLogs,
  getSettings,
  updateSettings
} from '../controllers/adminController.js';

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);

router.get('/workshops', listAdminWorkshops);
router.patch('/workshops/:id/review', reviewWorkshop);

router.get('/registrations', listAllRegistrations);

router.get('/discovered-events', listDiscoveredEvents);
router.patch('/discovered-events/:id', updateDiscoveredEvent);
router.delete('/discovered-events/:id', deleteDiscoveredEvent);
router.post('/discovered-events/sync', triggerSync);
router.get('/sync-logs', listSyncLogs);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
