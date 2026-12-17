import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';
import api, { resolveAssetUrl } from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { PackageSearch } from 'lucide-react';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?featured=true&limit=8'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeaturedProducts(prodRes.data.products || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load storefront data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/30">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              New Season Tech & Workspace Gear
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Upgrade your everyday setup.
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg leading-relaxed">
              Discover curated laptops, studio audio, ergonomic workspace tools, and commuter gear
              with transparent stock, verified reviews, and fast simulated checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-500 transition"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/products?featured=true"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Explore Featured
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Free Shipping Over EGP 5,000</p>
              <p className="text-xs text-slate-500">Flat EGP 60 delivery on smaller orders</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Flexible Payment</p>
              <p className="text-xs text-slate-500">Cash on Delivery or Card simulation</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Live Inventory & Tracking</p>
              <p className="text-xs text-slate-500">Real-time order status updates</p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="py-20">
          <Spinner size="lg" label="Loading storefront..." />
        </div>
      ) : error ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
            {error}
          </div>
        </div>
      ) : categories.length === 0 && featuredProducts.length === 0 ? (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            icon={PackageSearch}
            title="The catalog is empty"
            description="No products have been added yet. Run the database seed (npm run seed) or add products from the admin panel, then reload this page."
          />
        </div>
      ) : (
        <>
          {/* Categories */}
          <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Shop by Category
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Browse collections tailored to your workflow
                </p>
              </div>
              <Link
                to="/products"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                    {cat.imageUrl ? (
                      <img
                        src={resolveAssetUrl(cat.imageUrl)}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        Category
                      </div>
                    )}
                  </div>
                  <h3 className="mt-2.5 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500">{cat.productCount} products</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Featured Products */}
          <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Featured Products
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Hand-picked top performers and campus favorites
                </p>
              </div>
              <Link
                to="/products?featured=true"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                See all featured →
              </Link>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
