import Link from "next/link";
import { Mail, Share } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full pt-24 pb-12 bg-deep-navy dark:bg-ink-black text-pure-white dark:text-surface-variant">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        {/* Brand & Copyright */}
        <div className="col-span-1 md:col-span-1 mb-8 md:mb-0">
          <Link href="/" className="font-headline-md text-headline-md text-prestige-gold block mb-4">
            LuxeRegistry
          </Link>
          <p className="font-label-sm text-label-sm text-surface-variant/70">
            © {new Date().getFullYear()} LuxeRegistry. All rights reserved. Curated Excellence.
          </p>
        </div>

        {/* Links Column 1 */}
        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-pure-white mb-4 uppercase tracking-wider">Support</h4>
          <ul className="space-y-3">
            <li>
              <Link href="/track-order" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="#" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="#" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Links Column 2 */}
        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-pure-white mb-4 uppercase tracking-wider">Legal</h4>
          <ul className="space-y-3">
            <li>
              <Link href="#" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="#" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="#" className="font-label-sm text-label-sm text-surface-variant/70 hover:text-prestige-gold transition-colors duration-200">
                Privacy
              </Link>
            </li>
          </ul>
        </div>

        {/* Social/Newsletter Placeholder */}
        <div className="col-span-1">
          <h4 className="font-label-md text-label-md text-pure-white mb-4 uppercase tracking-wider">Stay Connected</h4>
          <div className="flex space-x-4">
            <Link href="#" className="text-surface-variant/70 hover:text-prestige-gold transition-colors">
              <Mail className="w-5 h-5" />
            </Link>
            <Link href="#" className="text-surface-variant/70 hover:text-prestige-gold transition-colors">
              <Share className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
