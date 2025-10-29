'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCartIcon, MagnifyingGlassIcon, Bars3Icon, XMarkIcon, UserIcon } from '@heroicons/react/24/outline';
import { Button } from '@demo-saas/ui';
import { SiteConfig } from '@demo-saas/themes';

interface HeaderProps {
  siteConfig: SiteConfig;
}

export function Header({ siteConfig }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0); // This would be connected to a cart state

  return (
    <header className="bg-background shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex w-full items-center justify-between border-b border-gray-200 py-6 lg:border-none">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              {siteConfig.logo ? (
                <img
                  className="h-10 w-auto"
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                />
              ) : (
                <span className="text-xl font-bold text-primary">{siteConfig.name}</span>
              )}
            </Link>
            <div className="ml-10 hidden space-x-8 lg:block">
              {siteConfig.navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.path}
                  className="text-base font-medium text-text hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="ml-10 space-x-4 flex items-center">
            <div className="hidden lg:flex lg:items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search"
                  className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-sm placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
              </div>
            </div>
            <Link href="/account" className="text-text hover:text-primary">
              <UserIcon className="h-6 w-6" />
            </Link>
            <Link href="/cart" className="text-text hover:text-primary relative">
              <ShoppingCartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
            <div className="lg:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                onClick={() => setMobileMenuOpen(true)}
              >
                <span className="sr-only">Open menu</span>
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div className="py-4 flex flex-wrap justify-center space-x-6 lg:hidden">
          {siteConfig.navigation.slice(0, 2).map((item) => (
            <Link
              key={item.label}
              href={item.path}
              className="text-base font-medium text-text hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`lg:hidden ${mobileMenuOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 z-50" />
        <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
          <div className="flex items-center justify-between">
            <Link href="/" className="-m-1.5 p-1.5">
              <span className="sr-only">{siteConfig.name}</span>
              {siteConfig.logo ? (
                <img
                  className="h-8 w-auto"
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                />
              ) : (
                <span className="text-lg font-bold text-primary">{siteConfig.name}</span>
              )}
            </Link>
            <button
              type="button"
              className="-m-2.5 rounded-md p-2.5 text-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="sr-only">Close menu</span>
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 flow-root">
            <div className="-my-6 divide-y divide-gray-500/10">
              <div className="space-y-2 py-6">
                {siteConfig.navigation.map((item) => (
                  <Link
                    key={item.label}
                    href={item.path}
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-text hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="py-6">
                <div className="mb-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search"
                      className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-sm placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <Link
                  href="/account"
                  className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-text hover:bg-gray-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Account
                </Link>
                <Link
                  href="/cart"
                  className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-text hover:bg-gray-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Cart {cartCount > 0 && `(${cartCount})`}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
