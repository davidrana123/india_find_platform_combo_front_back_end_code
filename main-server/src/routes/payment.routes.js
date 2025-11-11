import express from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  getPaymentHistory,
  getPayment,
  requestRefund,
} from '../controllers/payment.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

// All payment routes require authentication
router.use(protect);

router.post('/create', createPaymentOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);
router.get('/:id', getPayment);
router.post('/:id/refund', requestRefund);

export default router;
