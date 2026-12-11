function parseImages(imagesField, primaryImageUrl) {
  let list = [];
  if (Array.isArray(imagesField)) {
    list = imagesField.filter(Boolean);
  } else if (typeof imagesField === 'string' && imagesField.trim()) {
    try {
      const parsed = JSON.parse(imagesField);
      if (Array.isArray(parsed)) {
        list = parsed.filter(Boolean);
      }
    } catch {
      list = [];
    }
  }
  if (primaryImageUrl && !list.includes(primaryImageUrl)) {
    list.unshift(primaryImageUrl);
  }
  return list;
}

function formatProduct(product) {
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = product._count?.reviews ?? reviews.length;
  const averageRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: Number(product.price),
    stock: product.stock,
    imageUrl: product.imageUrl,
    images: parseImages(product.images, product.imageUrl),
    featured: product.featured,
    categoryId: product.categoryId,
    category: product.category || null,
    averageRating,
    reviewCount,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    ...(product.reviews ? { reviews: product.reviews } : {}),
  };
}

function roundCurrency(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

module.exports = { parseImages, formatProduct, roundCurrency };
