import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Store className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-extrabold">NovaMart</span>
            </Link>
            <p className="text-sm text-slate-500">
              Modern tech, workspace, and lifestyle essentials curated for students and creators.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link to="/products" className="hover:text-indigo-600">All Products</Link></li>
              <li><Link to="/products?featured=true" className="hover:text-indigo-600">Featured Gear</Link></li>
              <li><Link to="/products?category=electronics" className="hover:text-indigo-600">Electronics</Link></li>
              <li><Link to="/products?category=home-workspace" className="hover:text-indigo-600">Home & Workspace</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link to="/cart" className="hover:text-indigo-600">Shopping Cart</Link></li>
              <li><Link to="/orders" className="hover:text-indigo-600">Order Tracking</Link></li>
              <li><Link to="/profile" className="hover:text-indigo-600">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Store Perks</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>Free shipping over EGP 5,000</li>
              <li>Cash on Delivery & Card options</li>
              <li>Verified customer reviews</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NovaMart University Project. Built with React, Express & Prisma.</p>
          <p>Demo Storefront — No real payments processed.</p>
        </div>
      </div>
    </footer>
  );
}
