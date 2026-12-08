import express from 'express';
import {
  createOrder,
  getAllOrders,
  getUserOrders,
  updateOrderStatus,
  acceptOrder,
  deliverOrder
} from '../controllers/orderController.js';

const router = express.Router();

router.get('/', getAllOrders);
router.post('/', createOrder);
router.get('/user/:phone', getUserOrders);
router.patch('/:id/status', updateOrderStatus);
router.put('/:id/status', updateOrderStatus);
router.post('/:id/accept', acceptOrder);
router.put('/:id/accept', acceptOrder);
router.post('/:id/deliver', deliverOrder);
router.put('/:id/deliver', deliverOrder);

export default router;
