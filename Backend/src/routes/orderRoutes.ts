import express from 'express';
import {
  addOrder,
  getMyOrders,
  getOrders,
  acceptOrder,
  updateOrderToDelivered,
  cancelOrder,
  trackOrder,
} from '../controllers/orderController';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .post(protect, addOrder)
  .get(protect, admin, getOrders);

router.route('/myorders').get(protect, getMyOrders);
router.route('/track').post(trackOrder);

router.route('/:id/accept').put(protect, admin, acceptOrder);
router.route('/:id/deliver').put(protect, admin, updateOrderToDelivered);
router.route('/:id/cancel').put(protect, admin, cancelOrder);

export default router;
