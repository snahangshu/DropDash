import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-deep-navy text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <Link href="/" className="font-headline-md text-xl font-bold text-white tracking-tight">
            dropdash.in
          </Link>
          <p className="text-sm text-white/70 mt-3 max-w-xs">
            Curated digital products reviewed by our team and delivered directly to your email.
          </p>
          <p className="text-xs text-white/50 mt-5">
            &copy; {new Date().getFullYear()} DropDash. All rights reserved.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-prestige-gold mb-4">
            Store
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/products" className="hover:text-white transition-colors">
                Browse Catalog
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white transition-colors">
                My Orders
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white transition-colors">
                Check Order Status
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-prestige-gold mb-4">
            Account
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/login" className="hover:text-white transition-colors">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white transition-colors">
                Create Account
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
