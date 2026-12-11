const { z } = require('zod');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateUniqueSlug } = require('../utils/slugify');
const { buildUploadedFileUrl } = require('../middleware/uploadMiddleware');
const { formatProduct, parseImages } = require('../utils/serializers');

const productBodySchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
  price: z.coerce.number().positive('Price must be greater than 0'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  categoryId: z.coerce.number().int().positive('Please select a valid category'),
  featured: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((val) => val === true || val === 'true' || val === '1'),
  imageUrl: z.string().trim().optional().or(z.literal('')),
});

const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice,
    maxPrice,
    featured,
    sort = 'newest',
    page = '1',
    limit = '12',
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const where = {};

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (category && String(category).trim()) {
    const catParam = String(category).trim();
    const catId = Number(catParam);
    if (Number.isInteger(catId) && catId > 0) {
      where.categoryId = catId;
    } else {
      where.category = { slug: catParam };
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min) && min >= 0) {
      where.price = { ...(where.price || {}), gte: min };
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max) && max >= 0) {
      where.price = { ...(where.price || {}), lte: max };
    }
  }

  if (featured === 'true' || featured === '1') {
    where.featured = true;
  }

  // For rating sort we fetch matching products and sort in memory by avg rating cleanly
  const isRatingSort = sort === 'rating';

  let orderBy = { createdAt: 'desc' };
  if (sort === 'price_asc') orderBy = { price: 'asc' };
  else if (sort === 'price_desc') orderBy = { price: 'desc' };
  else if (sort === 'name_asc') orderBy = { name: 'asc' };

  if (isRatingSort) {
    const allMatching = await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        _count: { select: { reviews: true } },
      },
    });

    const formatted = allMatching.map((p) => {
      const f = formatProduct(p);
      delete f.reviews;
      return f;
    });

    formatted.sort((a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount);
    const total = formatted.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const offset = (pageNum - 1) * limitNum;

    return res.json({
      success: true,
      products: formatted.slice(offset, offset + limitNum),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
      },
    });
  }

  const [total, rawProducts] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        _count: { select: { reviews: true } },
      },
    }),
  ]);

  const products = rawProducts.map((p) => {
    const f = formatProduct(p);
    delete f.reviews;
    return f;
  });

  res.json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const numericId = Number(idOrSlug);
  const where = Number.isInteger(numericId) && numericId > 0 ? { id: numericId } : { slug: idOrSlug };

  const product = await prisma.product.findUnique({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
        },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  res.json({
    success: true,
    product: formatProduct(product),
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(
      400,
      'Validation failed',
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const { name, description, price, stock, categoryId, featured, imageUrl } = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new ApiError(400, 'Selected category does not exist.');
  }

  const uploadedFiles = Array.isArray(req.files) ? req.files : req.file ? [req.file] : [];
  const uploadedUrls = uploadedFiles.map(buildUploadedFileUrl).filter(Boolean);
  const primaryImage = uploadedUrls[0] || imageUrl || null;
  const gallery = uploadedUrls.length > 0 ? uploadedUrls : primaryImage ? [primaryImage] : [];

  const slug = await generateUniqueSlug(prisma.product, name);

  const created = await prisma.product.create({
    data: {
      name,
      slug,
      description,
      price: Number(price.toFixed(2)),
      stock,
      categoryId,
      featured: Boolean(featured),
      imageUrl: primaryImage,
      images: JSON.stringify(gallery),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
      _count: { select: { reviews: true } },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: formatProduct(created),
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Product not found.');
  }

  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(
      400,
      'Validation failed',
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const { name, description, price, stock, categoryId, featured, imageUrl } = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new ApiError(400, 'Selected category does not exist.');
  }

  const uploadedFiles = Array.isArray(req.files) ? req.files : req.file ? [req.file] : [];
  const uploadedUrls = uploadedFiles.map(buildUploadedFileUrl).filter(Boolean);

  let nextPrimaryImage = existing.imageUrl;
  let nextGallery = parseImages(existing.images, existing.imageUrl);

  if (uploadedUrls.length > 0) {
    nextPrimaryImage = uploadedUrls[0];
    nextGallery = uploadedUrls;
  } else if (imageUrl && imageUrl !== existing.imageUrl) {
    nextPrimaryImage = imageUrl;
    nextGallery = [imageUrl];
  }

  const slug = name !== existing.name ? await generateUniqueSlug(prisma.product, name, id) : existing.slug;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name,
      slug,
      description,
      price: Number(price.toFixed(2)),
      stock,
      categoryId,
      featured: Boolean(featured),
      imageUrl: nextPrimaryImage,
      images: JSON.stringify(nextGallery),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
      _count: { select: { reviews: true } },
    },
  });

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product: formatProduct(updated),
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Product not found.');
  }

  await prisma.product.delete({ where: { id } });

  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
