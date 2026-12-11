import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, PackageSearch } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get('minPrice') || '');
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get('maxPrice') || '');

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeCategory = searchParams.get('category') || '';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeFeatured = searchParams.get('featured') || '';
  const activePage = Number(searchParams.get('page') || 1);
  const activeSearch = searchParams.get('search') || '';
  const activeMinPrice = searchParams.get('minPrice') || '';
  const activeMaxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    setSearchInput(activeSearch);
    setMinPriceInput(activeMinPrice);
    setMaxPriceInput(activeMaxPrice);
  }, [activeSearch, activeMinPrice, activeMaxPrice]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      setError('');
      try {
        const params = {
          page: activePage,
          limit: 12,
          sort: activeSort,
        };
        if (activeSearch) params.search = activeSearch;
        if (activeCategory) params.category = activeCategory;
        if (activeMinPrice) params.minPrice = activeMinPrice;
        if (activeMaxPrice) params.maxPrice = activeMaxPrice;
        if (activeFeatured) params.featured = activeFeatured;

        const { data } = await api.get('/products', { params });
        if (!active) return;
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load products.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [activePage, activeSort, activeSearch, activeCategory, activeMinPrice, activeMaxPrice, activeFeatured]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    updateParams({
      search: searchInput.trim(),
      minPrice: minPriceInput.trim(),
      maxPrice: maxPriceInput.trim(),
    });
  };

  const handleReset = () => {
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {activeFeatured === 'true' ? 'Featured Products' : 'Shop All Products'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {pagination.total} {pagination.total === 1 ? 'item' : 'items'} available
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-sm font-medium text-slate-600">
            Sort:
          </label>
          <select
            id="sort-select"
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Filters & Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-4">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1">
          <form
            onSubmit={handleFilterSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-800">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                Filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>

            {/* Search */}
            <div>
              <label htmlFor="filter-search" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Keyword
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="filter-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Categories */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">Category</span>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => updateParams({ category: '' })}
                  className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
                    activeCategory === ''
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParams({ category: cat.slug })}
                    className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition ${
                      activeCategory === cat.slug
                        ? 'bg-indigo-50 font-semibold text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="text-xs text-slate-400">{cat.productCount}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">Price Range ($)</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  step="1"
                  aria-label="Minimum price"
                  placeholder="Min"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  aria-label="Maximum price"
                  placeholder="Max"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Featured toggle */}
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatured === 'true'}
                onChange={(e) => updateParams({ featured: e.target.checked ? 'true' : '' })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Featured items only</span>
            </label>

            <Button type="submit" className="w-full">
              Apply Filters
            </Button>
          </form>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="py-20">
              <Spinner size="lg" label="Loading products..." />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
              {error}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching products found"
              description="Try clearing your search or adjusting your category and price filters."
              action={
                <Button variant="secondary" onClick={handleReset}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => updateParams({ page: nextPage })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
