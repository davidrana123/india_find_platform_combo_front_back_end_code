import express from 'express';
import {
  createLead,
  getMyLeads,
  getLead,
  updateLeadStatus,
  deleteLead,
  getLeadStats,
} from '../controllers/lead.controller.js';
import { protect, optionalAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validator.middleware.js';
import { createLeadSchema, updateLeadStatusSchema } from '../utils/validation.js';

const router = express.Router();

// Create lead (public or authenticated)
router.post('/business/:businessId', optionalAuth, validate(createLeadSchema), createLead);

// Protected routes - require authentication
router.use(protect);

router.get('/my', getMyLeads);
router.get('/stats', getLeadStats);
router.get('/:id', getLead);
router.put('/:id/status', validate(updateLeadStatusSchema), updateLeadStatus);
router.delete('/:id', deleteLead);

export default router;
