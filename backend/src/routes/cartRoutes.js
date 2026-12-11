const express = require('express');
const {
  addToCartSchema,
  updateCartItemSchema,
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', getCart);
router.post('/items', validateBody(addToCartSchema), addCartItem);
router.patch('/items/:itemId', validateBody(updateCartItemSchema), updateCartItem);
router.delete('/items/:itemId', removeCartItem);
router.delete('/', clearCart);

module.exports = router;
