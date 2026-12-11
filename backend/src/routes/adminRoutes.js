const express = require('express');
const {
  updateOrderStatusSchema,
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
} = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.get('/stats', getDashboardStats);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', validateBody(updateOrderStatusSchema), updateOrderStatus);
router.get('/users', getAllUsers);

module.exports = router;
