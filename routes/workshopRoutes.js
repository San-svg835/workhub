import express from 'express';
import { protect, optionalAuth, requireRole, requireActiveAccount } from '../middleware/authMiddleware.js';
import {
  getHomeFeed,
  listWorkshops,
  getWorkshop,
  listHostWorkshops,
  createWorkshop,
  updateWorkshop,
  updateWorkshopStatus,
  deleteWorkshop,
  reportWorkshop
} from '../controllers/workshopController.js';

const router = express.Router();

router.get('/home', getHomeFeed);
router.get('/host/mine', protect, requireRole('host', 'admin'), listHostWorkshops);
router.get('/', listWorkshops);
router.get('/:id', optionalAuth, getWorkshop);

router.post('/', protect, requireRole('host', 'admin'), requireActiveAccount, createWorkshop);
router.put('/:id', protect, requireRole('host', 'admin'), updateWorkshop);
router.patch('/:id/status', protect, requireRole('host', 'admin'), updateWorkshopStatus);
router.delete('/:id', protect, requireRole('host', 'admin'), deleteWorkshop);
router.post('/:id/report', protect, reportWorkshop);

export default router;
