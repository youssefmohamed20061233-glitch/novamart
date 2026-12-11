const { z } = require('zod');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { roundCurrency } = require('../utils/serializers');

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'], {
    errorMap: () => ({ message: 'Status must be PENDING, SHIPPED, DELIVERED, or CANCELLED' }),
  }),
});

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalCategories,
    totalOrders,
    revenueAggregate,
    ordersByStatusRaw,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      orderBy: { stock: 'asc' },
      take: 6,
      include: { category: { select: { name: true } } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  const statusBreakdown = {
    PENDING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  for (const row of ordersByStatusRaw) {
    statusBreakdown[row.status] = row._count.status;
  }

  res.json({
    success: true,
    stats: {
      totalSales: roundCurrency(revenueAggregate._sum.total || 0),
      totalOrders,
      totalUsers,
      totalProducts,
      totalCategories,
      statusBreakdown,
      lowStockProducts,
      recentOrders,
    },
  });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = '1', limit = '20' } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const where = {};
  if (status && ['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(String(status).toUpperCase())) {
    where.status = String(status).toUpperCase();
  }
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { orderNumber: { contains: q, mode: 'insensitive' } },
      { shippingName: { contains: q, mode: 'insensitive' } },
      { user: { email: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
    }),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const { status } = req.body;

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      throw new ApiError(404, 'Order not found.');
    }

    if (existing.status === 'CANCELLED' && status !== 'CANCELLED') {
      throw new ApiError(400, 'Cancelled orders cannot be reopened.');
    }

    // Restore stock when transitioning into CANCELLED
    if (existing.status !== 'CANCELLED' && status === 'CANCELLED') {
      for (const item of existing.items) {
        if (item.productId) {
          await tx.product.updateMany({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    }

    const nextPaymentStatus =
      status === 'DELIVERED' && existing.paymentMethod === 'COD'
        ? 'PAID'
        : existing.paymentStatus;

    return tx.order.update({
      where: { id },
      data: {
        status,
        paymentStatus: nextPaymentStatus,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
    });
  });

  res.json({
    success: true,
    message: `Order status updated to ${status}.`,
    order: updatedOrder,
  });
});

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      city: true,
      country: true,
      createdAt: true,
      _count: {
        select: { orders: true, reviews: true },
      },
    },
  });

  res.json({
    success: true,
    users,
  });
});

module.exports = {
  updateOrderStatusSchema,
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
};
