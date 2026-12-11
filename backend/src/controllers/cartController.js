const { z } = require('zod');
const prisma = require('../config/db');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { roundCurrency } = require('../utils/serializers');

const addToCartSchema = z.object({
  productId: z.coerce.number().int().positive('Invalid product ID'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99).default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative').max(99),
});

async function getOrCreateCartWithItems(userId) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: { select: { id: true, name: true, slug: true } },
              },
            },
          },
        },
      },
    });
  }

  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    lineTotal: roundCurrency(item.product.price * item.quantity),
    product: {
      id: item.product.id,
      name: item.product.name,
      slug: item.product.slug,
      price: Number(item.product.price),
      stock: item.product.stock,
      imageUrl: item.product.imageUrl,
      category: item.product.category,
    },
  }));

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const shippingFee =
    subtotal === 0 || subtotal >= env.freeShippingThreshold ? 0 : roundCurrency(env.shippingFee);
  const total = roundCurrency(subtotal + shippingFee);

  return {
    id: cart.id,
    items,
    itemCount,
    subtotal,
    shippingFee,
    freeShippingThreshold: env.freeShippingThreshold,
    total,
  };
}

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCartWithItems(req.user.id);
  res.json({
    success: true,
    cart,
  });
});

const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  if (product.stock <= 0) {
    throw new ApiError(400, 'This product is currently out of stock.');
  }

  let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId: req.user.id } });
  }

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId,
      },
    },
  });

  const desiredQty = (existingItem ? existingItem.quantity : 0) + quantity;
  if (desiredQty > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} unit(s) of "${product.name}" available in stock.`
    );
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: desiredQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });
  }

  const updatedCart = await getOrCreateCartWithItems(req.user.id);
  res.status(201).json({
    success: true,
    message: 'Item added to cart.',
    cart: updatedCart,
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    throw new ApiError(400, 'Invalid cart item ID.');
  }

  const { quantity } = req.body;

  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });

  if (!cartItem || cartItem.cart.userId !== req.user.id) {
    throw new ApiError(404, 'Cart item not found.');
  }

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    if (quantity > cartItem.product.stock) {
      throw new ApiError(
        400,
        `Only ${cartItem.product.stock} unit(s) of "${cartItem.product.name}" available in stock.`
      );
    }
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  const updatedCart = await getOrCreateCartWithItems(req.user.id);
  res.json({
    success: true,
    message: quantity === 0 ? 'Item removed from cart.' : 'Cart updated.',
    cart: updatedCart,
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    throw new ApiError(400, 'Invalid cart item ID.');
  }

  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!cartItem || cartItem.cart.userId !== req.user.id) {
    throw new ApiError(404, 'Cart item not found.');
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  const updatedCart = await getOrCreateCartWithItems(req.user.id);
  res.json({
    success: true,
    message: 'Item removed from cart.',
    cart: updatedCart,
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  const updatedCart = await getOrCreateCartWithItems(req.user.id);
  res.json({
    success: true,
    message: 'Cart cleared.',
    cart: updatedCart,
  });
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
