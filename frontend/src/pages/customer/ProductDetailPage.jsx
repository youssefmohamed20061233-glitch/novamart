import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
  CheckCircle2,
  PackageX,
} from 'lucide-react';
import api, { resolveAssetUrl } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StarRating from '../../components/product/StarRating';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/products/${idOrSlug}`);
      const prod = data.product;
      setProduct(prod);
      setSelectedImage(prod.images?.[0] || prod.imageUrl || '');
      const existingReview = prod.reviews?.find((r) => r.userId === user?.id);
      if (existingReview) {
        setRating(existingReview.rating);
        setComment(existingReview.comment);
      }
    } catch (err) {
      setError(err.message || 'Product could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [idOrSlug, user?.id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addItem(product.id, quantity);
      toast.success(`Added ${quantity} × "${product.name}" to your cart.`);
    } catch (err) {
      toast.error(err.message || 'Could not add product to cart.');
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    if (comment.trim().length < 3) {
      setReviewError('Please write at least 3 characters for your review.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await api.post(`/products/${product.id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      toast.success('Your review has been saved.');
      await fetchProduct();
    } catch (err) {
      setReviewError(err.message || 'Failed to save review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.info('Review removed.');
      setComment('');
      setRating(5);
      await fetchProduct();
    } catch (err) {
      toast.error(err.message || 'Could not delete review.');
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <Spinner size="lg" label="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-rose-600">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          ← Back to Shop
        </Link>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Products
      </Link>

      {/* Main Product Section */}
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {selectedImage ? (
              <img
                src={resolveAssetUrl(selectedImage)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No Image</div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-24 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveAssetUrl(img)}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && (
              <Link
                to={`/products?category=${product.category.slug}`}
                className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                {product.category.name}
              </Link>
            )}
            {product.featured && <Badge tone="indigo">Featured</Badge>}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <StarRating rating={product.averageRating} count={product.reviewCount} size="md" />
          </div>

          <p className="mt-5 text-3xl font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </p>

          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600">
                <PackageX className="h-4 w-4" aria-hidden="true" />
                Currently Out of Stock
              </span>
            )}
          </div>

          <p className="mt-6 text-base leading-relaxed text-slate-600">{product.description}</p>

          {/* Add to Cart Controls */}
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || product.stock === 0}
                className="p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-40 rounded-l-xl"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-12 text-center text-sm font-bold text-slate-900">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                disabled={quantity >= product.stock || product.stock === 0}
                className="p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-40 rounded-r-xl"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1 min-w-48"
              disabled={product.stock === 0}
              loading={adding}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-slate-200 pt-10">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Write a review */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">Customer Reviews</h2>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-3xl font-extrabold text-slate-900">
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : '—'}
                </span>
                <div>
                  <StarRating rating={product.averageRating} size="md" />
                  <p className="text-xs text-slate-500 mt-0.5">
                    Based on {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>

              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-slate-900">Write or Update Your Review</h3>
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                          className="rounded-md p-1 hover:bg-amber-50"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              value <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-200 text-slate-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="review-comment" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Your Review
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      required
                      minLength={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts on quality, performance, and value..."
                      className="nm-field-control w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  {reviewError && <p className="text-xs font-medium text-rose-600">{reviewError}</p>}

                  <Button type="submit" loading={reviewSubmitting} className="w-full">
                    Submit Review
                  </Button>
                </form>
              ) : (
                <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                  <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                    Log in
                  </Link>{' '}
                  to share your review of this product.
                </div>
              )}
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            {product.reviews?.length > 0 ? (
              product.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{rev.user?.name || 'Customer'}</p>
                      <div className="mt-1 flex items-center gap-2.5">
                        <StarRating rating={rev.rating} />
                        <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                      </div>
                    </div>
                    {(user?.id === rev.userId || isAdmin) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        aria-label="Delete review"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No reviews yet. Be the first to review this product!
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
