const express = require('express');
const { deleteReview } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.delete('/:id', authenticate, deleteReview);

module.exports = router;
