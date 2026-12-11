const express = require('express');
const {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const {
  reviewBodySchema,
  getProductReviews,
  upsertReview,
} = require('../controllers/reviewController');
const { authenticate, authorizeAdmin } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

router.post('/', authenticate, authorizeAdmin, uploadImage.array('images', 5), createProduct);
router.put('/:id', authenticate, authorizeAdmin, uploadImage.array('images', 5), updateProduct);
router.delete('/:id', authenticate, authorizeAdmin, deleteProduct);

// Product-scoped reviews
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', authenticate, validateBody(reviewBodySchema), upsertReview);

module.exports = router;
