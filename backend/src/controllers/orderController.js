const { z } = require('zod');
const prisma = require('../config/db');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { roundCurrency } = require('../utils/serializers');

const createOrderSchema = z
  .object({
    shippingName: z.string().trim().min(2, 'Recipient name is required').max(100),
    shippingPhone: z.string().trim().min(6, 'Phone number is required').max(30),
    shippingAddress: z.string().trim().min(5, 'Street address is required').max(200),
    shippingCity: z.string().trim().min(2, 'City is required').max(80),
    shippingPostalCode: z.string().trim().min(2, 'Postal code is required').max(20),
    shippingCountry: z.string().trim().min(2, 'Country is required').max(80),
    paymentMethod: z.enum(['COD', 'CARD'], {
      errorMap: () => ({ message: 'Payment method must be COD or CARD' }),
    }),
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvc: z.string().optional(),
    cardHolderName: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'CARD') {
      const digits = (data.cardNumber || '').replace(/\s+/g, '');
      if (!/^\d{13,19}$/.test(digits)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardNumber'],
          message: 'Enter a valid 13-19 digit card number',
        });
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((data.cardExpiry || '').trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardExpiry'],
          message: 'Expiry must be in MM/YY format',
        });
      }
      if (!/^\d{3,4}$/.test((data.cardCvc || '').trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardCvc'],
          message: 'CVC must be 3 or 4 digits',
        });
      }
      if (!data.cardHolderName || data.cardHolderName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardHolderName'],
          message: 'Cardholder name is required',
        });
      }
    }
  });

function generateOrderNumber() {
  const timestampPart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `ORD-${timestampPart}-${randomPart}`;
}

const createOrder = asyncHandler(async (req, res) => {
  const {
    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    shippingPostalCode,
    shippingCountry,
    paymentMethod,
    cardNumber,
  } = req.body;

  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }

    let subtotal = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      if (!item.product) {
        throw new ApiError(400, 'One of the products in your cart is no longer available.');
      }
      if (item.product.stock < item.quantity) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}.`
        );
      }

      // Atomic conditional stock decrement to avoid race conditions
      const stockUpdate = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (stockUpdate.count === 0) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.name}". Please adjust quantity.`
        );
      }

      const unitPrice = Number(item.product.price);
      subtotal += unitPrice * item.quantity;

      orderItemsData.push({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.imageUrl,
        price: unitPrice,
        quantity: item.quantity,
      });
    }

    subtotal = roundCurrency(subtotal);
    const shippingFee =
      subtotal >= env.freeShippingThreshold ? 0 : roundCurrency(env.shippingFee);
    const total = roundCurrency(subtotal + shippingFee);

    const cardLast4 =
      paymentMethod === 'CARD'
        ? (cardNumber || '').replace(/\s+/g, '').slice(-4)
        : null;
    const paymentStatus = paymentMethod === 'CARD' ? 'PAID' : 'PENDING';

    const createdOrder = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: req.user.id,
        status: 'PENDING',
        paymentMethod,
        paymentStatus,
        cardLast4,
        subtotal,
        shippingFee,
        total,
        shippingName,
        shippingPhone,
        shippingAddress,
        shippingCity,
        shippingPostalCode,
        shippingCountry,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return createdOrder;
  });

  res.status(201).json({
    success: true,
    message:
      paymentMethod === 'CARD'
        ? 'Payment confirmed and order placed successfully!'
        : 'Order placed successfully! Pay on delivery.',
    order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
    },
  });

  res.json({
    success: true,
    orders,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'You do not have permission to view this order.');
  }

  res.json({
    success: true,
    order,
  });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new ApiError(404, 'Order not found.');
    }
    if (order.userId !== req.user.id) {
      throw new ApiError(403, 'You can only cancel your own orders.');
    }
    if (order.status !== 'PENDING') {
      throw new ApiError(400, `Cannot cancel an order with status "${order.status}".`);
    }

    for (const item of order.items) {
      if (item.productId) {
        await tx.product.updateMany({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { items: true },
    });
  });

  res.json({
    success: true,
    message: 'Order cancelled and inventory restored.',
    order: updated,
  });
});

module.exports = {
  createOrderSchema,
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
};
