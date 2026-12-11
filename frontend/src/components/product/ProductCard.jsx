import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import StarRating from './StarRating';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast.success(`Added "${product.name}" to cart`);
    } catch (err) {
      toast.error(err.message || 'Could not add item to cart.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {product.imageUrl ? (
          <img
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400 text-sm">
            No Image
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.featured && <Badge tone="indigo">Featured</Badge>}
          {product.stock === 0 && <Badge tone="rose">Out of Stock</Badge>}
          {product.stock > 0 && product.stock <= 5 && (
            <Badge tone="amber">Only {product.stock} left</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {product.category?.name || 'General'}
          </span>
          <StarRating rating={product.averageRating} count={product.reviewCount} />
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-base font-bold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs text-slate-500 flex-1">{product.description}</p>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <span className="text-lg font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <Button
            size="sm"
            variant={product.stock === 0 ? 'secondary' : 'primary'}
            disabled={product.stock === 0}
            loading={adding}
            onClick={handleAddToCart}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {product.stock === 0 ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </article>
  );
}
