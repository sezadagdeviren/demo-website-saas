'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button, Input } from '@demo-saas/ui';
import { MagnifyingGlassIcon, FunnelIcon, Squares2X2Icon, Bars4Icon } from '@heroicons/react/24/outline';

// Mock products data
const products = [
  {
    id: '1',
    name: 'Leather Backpack',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Accessories',
  },
  {
    id: '2',
    name: 'Wireless Headphones',
    price: 129.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Electronics',
  },
  {
    id: '3',
    name: 'Cotton T-Shirt',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Clothing',
  },
  {
    id: '4',
    name: 'Ceramic Watch',
    price: 199.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Accessories',
  },
  {
    id: '5',
    name: 'Denim Jeans',
    price: 59.99,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Clothing',
  },
  {
    id: '6',
    name: 'Sunglasses',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Accessories',
  },
  {
    id: '7',
    name: 'Smartphone',
    price: 699.99,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02ff9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Electronics',
  },
  {
    id: '8',
    name: 'Running Shoes',
    price: 119.99,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    category: 'Footwear',
  },
];

// Filter options
const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'footwear', label: 'Footwear' },
];

const sortOptions = [
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('price-low');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter and sort products
  const filteredProducts = products
    .filter(product => 
      (selectedCategory === 'all' || 
       product.category.toLowerCase() === selectedCategory) &&
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold text-text">Products</h1>

      {/* Filters and search */}
      <div className="mt-6 flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div className="w-full lg:w-auto flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search products..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <select
              className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-base focus:border-primary focus:outline-none focus:ring-primary sm:text-sm"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="w-full lg:w-auto flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="sm:w-48">
            <select
              className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-base focus:border-primary focus:outline-none focus:ring-primary sm:text-sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              className={`p-2 rounded-md ${
                viewMode === 'grid' ? 'bg-gray-100 text-primary' : 'text-gray-500'
              }`}
              onClick={() => setViewMode('grid')}
            >
              <Squares2X2Icon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className={`p-2 rounded-md ${
                viewMode === 'list' ? 'bg-gray-100 text-primary' : 'text-gray-500'
              }`}
              onClick={() => setViewMode('list')}
            >
              <Bars4Icon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile filter button */}
      <div className="lg:hidden mt-4">
        <Button
          variant="outline"
          className="w-full flex items-center justify-center"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <FunnelIcon className="h-5 w-5 mr-2" />
          Filters
        </Button>
      </div>

      {/* Mobile filters */}
      {filtersOpen && (
        <div className="lg:hidden mt-4 p-4 border rounded-md bg-white">
          <h3 className="text-lg font-medium text-text">Categories</h3>
          <div className="mt-2 space-y-2">
            {categories.map((category) => (
              <div key={category.value} className="flex items-center">
                <input
                  id={`mobile-category-${category.value}`}
                  name="category"
                  type="radio"
                  className="h-4 w-4 text-primary focus:ring-primary"
                  checked={selectedCategory === category.value}
                  onChange={() => setSelectedCategory(category.value)}
                />
                <label
                  htmlFor={`mobile-category-${category.value}`}
                  className="ml-3 text-sm text-gray-700"
                >
                  {category.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products grid/list */}
      <div className="mt-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-gray-500">No products found matching your criteria.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {filteredProducts.map((product) => (
              <div key={product.id} className="group relative">
                <div className="w-full min-h-80 bg-gray-200 aspect-square rounded-md overflow-hidden group-hover:opacity-75">
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={400}
                    height={400}
                    className="w-full h-full object-center object-cover"
                  />
                </div>
                <div className="mt-4 flex justify-between">
                  <div>
                    <h3 className="text-sm text-text">
                      <Link href={`/products/${product.id}`}>
                        <span aria-hidden="true" className="absolute inset-0" />
                        {product.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">{product.category}</p>
                  </div>
                  <p className="text-sm font-medium text-text">${product.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="flex border rounded-md overflow-hidden">
                <div className="w-48 h-48 flex-shrink-0">
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={200}
                    height={200}
                    className="w-full h-full object-center object-cover"
                  />
                </div>
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-text">
                      <Link href={`/products/${product.id}`}>{product.name}</Link>
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">{product.category}</p>
                    <p className="mt-2 text-sm text-gray-700">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-lg font-medium text-text">${product.price.toFixed(2)}</p>
                    <Button variant="outline" size="sm">
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
