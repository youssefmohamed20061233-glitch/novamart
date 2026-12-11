const { z } = require('zod');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const reviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5'),
  comment: z.string().trim().min(3, 'Review comment must be at least 3 characters').max(1000),
});

const getProductReviews = asyncHandler(async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const reviews = await prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  res.json({
    success: true,
    reviews,
  });
});

const upsertReview = asyncHandler(async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const { rating, comment } = req.body;

  const review = await prisma.review.upsert({
    where: {
      userId_productId: {
        userId: req.user.id,
        productId,
      },
    },
    update: { rating, comment },
    create: {
      userId: req.user.id,
      productId,
      rating,
      comment,
    },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Review saved successfully.',
    review,
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid review ID.');
  }

  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  if (review.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not allowed to delete this review.');
  }

  await prisma.review.delete({ where: { id } });

  res.json({
    success: true,
    message: 'Review deleted successfully.',
  });
});

module.exports = {
  reviewBodySchema,
  getProductReviews,
  upsertReview,
  deleteReview,
};
