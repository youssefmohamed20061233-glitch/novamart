const { z } = require('zod');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateUniqueSlug } = require('../utils/slugify');
const { buildUploadedFileUrl } = require('../middleware/uploadMiddleware');

const categoryBodySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  imageUrl: z.string().trim().optional().or(z.literal('')),
});

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  res.json({
    success: true,
    categories: categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      productCount: cat._count.products,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    })),
  });
});

const getCategoryByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const numericId = Number(idOrSlug);
  const where = Number.isInteger(numericId) && numericId > 0 ? { id: numericId } : { slug: idOrSlug };

  const category = await prisma.category.findUnique({
    where,
    include: {
      _count: { select: { products: true } },
    },
  });

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  res.json({
    success: true,
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      productCount: category._count.products,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    },
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const parsed = categoryBodySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, 'Validation failed', parsed.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    })));
  }

  const { name, description, imageUrl } = parsed.data;
  const existingName = await prisma.category.findUnique({ where: { name } });
  if (existingName) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const slug = await generateUniqueSlug(prisma.category, name);
  const uploadedUrl = buildUploadedFileUrl(req.file);

  const category = await prisma.category.create({
    data: {
      name,
      slug,
      description: description || null,
      imageUrl: uploadedUrl || imageUrl || null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid category ID.');
  }

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Category not found.');
  }

  const parsed = categoryBodySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, 'Validation failed', parsed.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    })));
  }

  const { name, description, imageUrl } = parsed.data;

  const duplicate = await prisma.category.findFirst({
    where: { name, NOT: { id } },
  });
  if (duplicate) {
    throw new ApiError(409, 'Another category with this name already exists.');
  }

  const slug = name !== existing.name ? await generateUniqueSlug(prisma.category, name, id) : existing.slug;
  const uploadedUrl = buildUploadedFileUrl(req.file);

  const category = await prisma.category.update({
    where: { id },
    data: {
      name,
      slug,
      description: description || null,
      imageUrl: uploadedUrl || (imageUrl !== undefined && imageUrl !== '' ? imageUrl : existing.imageUrl),
    },
  });

  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid category ID.');
  }

  const existing = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!existing) {
    throw new ApiError(404, 'Category not found.');
  }

  if (existing._count.products > 0) {
    throw new ApiError(
      400,
      `Cannot delete category "${existing.name}" because ${existing._count.products} product(s) still belong to it.`
    );
  }

  await prisma.category.delete({ where: { id } });

  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  getCategoryByIdOrSlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
