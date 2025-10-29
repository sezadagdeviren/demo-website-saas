import Link from 'next/link';
import { SiteConfig } from '@demo-saas/themes';

interface FooterProps {
  siteConfig: SiteConfig;
}

export function Footer({ siteConfig }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-12 md:flex md:items-center md:justify-between">
          <div className="flex justify-center space-x-6 md:order-2">
            {siteConfig.footer.socialLinks?.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                className="text-gray-400 hover:text-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sr-only">{link.platform}</span>
                {/* Simple text fallback for social icons */}
                <span>{link.platform}</span>
              </a>
            ))}
          </div>
          <div className="mt-8 md:order-1 md:mt-0">
            <p className="text-center text-base text-gray-400">
              &copy; {currentYear} {siteConfig.name}. All rights reserved.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-200 py-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div>
              <h3 className="text-sm font-semibold text-text tracking-wider uppercase">Shop</h3>
              <ul role="list" className="mt-4 space-y-4">
                <li>
                  <Link href="/products" className="text-base text-gray-500 hover:text-primary">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="text-base text-gray-500 hover:text-primary">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/new-arrivals" className="text-base text-gray-500 hover:text-primary">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/sale" className="text-base text-gray-500 hover:text-primary">
                    Sale
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text tracking-wider uppercase">Account</h3>
              <ul role="list" className="mt-4 space-y-4">
                <li>
                  <Link href="/account" className="text-base text-gray-500 hover:text-primary">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="text-base text-gray-500 hover:text-primary">
                    Order History
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="text-base text-gray-500 hover:text-primary">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="text-base text-gray-500 hover:text-primary">
                    Returns
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text tracking-wider uppercase">Company</h3>
              <ul role="list" className="mt-4 space-y-4">
                <li>
                  <Link href="/about" className="text-base text-gray-500 hover:text-primary">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-base text-gray-500 hover:text-primary">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-base text-gray-500 hover:text-primary">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-base text-gray-500 hover:text-primary">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text tracking-wider uppercase">Legal</h3>
              <ul role="list" className="mt-4 space-y-4">
                <li>
                  <Link href="/privacy" className="text-base text-gray-500 hover:text-primary">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-base text-gray-500 hover:text-primary">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="text-base text-gray-500 hover:text-primary">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/refund" className="text-base text-gray-500 hover:text-primary">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {siteConfig.footer.text && (
          <div className="border-t border-gray-200 py-8">
            <p className="text-base text-gray-400 text-center">{siteConfig.footer.text}</p>
          </div>
        )}
      </div>
    </footer>
  );
}
