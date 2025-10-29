'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@demo-saas/ui';
import { StarIcon } from '@heroicons/react/20/solid';

// Mock product data
const product = {
  id: '1',
  name: 'Leather Backpack',
  price: 79.99,
  description: 'A stylish and durable leather backpack perfect for everyday use. Features multiple compartments for organization and padded straps for comfort.',
  features: [
    'Genuine leather material',
    'Multiple compartments',
    'Padded laptop sleeve',
    'Adjustable shoulder straps',
    'Water-resistant finish',
  ],
  images: [
    'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    'https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
  ],
  colors: [
    { name: 'Black', value: '#000000' },
    { name: 'Brown', value: '#795548' },
    { name: 'Navy', value: '#0d47a1' },
  ],
  sizes: ['Small', 'Medium', 'Large'],
  rating: 4.5,
  reviewCount: 127,
  inStock: true,
  relatedProducts: [
    {
      id: '2',
      name: 'Canvas Tote Bag',
      price: 49.99,
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    },
    {
      id: '3',
      name: 'Leather Wallet',
      price: 34.99,
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    },
    {
      id: '4',
      name: 'Travel Pouch',
      price: 29.99,
      image: 'https://images.unsplash.com/photo-1473188588951-666fce8e7c68?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800&q=80',
    },
  ],
};

export default function ProductPage({ params }: { params: { id: string } }) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState(product.images[0]);

  const handleAddToCart = () => {
    console.log('Added to cart:', {
      productId: params.id,
      name: product.name,
      price: product.price,
      color: selectedColor,
      size: selectedSize,
      quantity,
    });
    // In a real implementation, this would dispatch to a cart state manager
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
        {/* Product images */}
        <div className="lg:max-w-lg lg:self-start">
          <div className="aspect-square rounded-lg overflow-hidden">
            <Image
              src={mainImage}
              alt={product.name}
              width={800}
              height={800}
              className="w-full h-full object-center object-cover"
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {product.images.map((image) => (
              <button
                key={image}
                className={`aspect-square rounded-md overflow-hidden ${
                  mainImage === image ? 'ring-2 ring-primary' : 'ring-1 ring-gray-200'
                }`}
                onClick={() => setMainImage(image)}
              >
                <Image
                  src={image}
                  alt={product.name}
                  width={200}
                  height={200}
                  className="w-full h-full object-center object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product details */}
        <div className="mt-10 lg:mt-0">
          <h1 className="text-3xl font-bold text-text">{product.name}</h1>
          <div className="mt-3">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl text-text">${product.price.toFixed(2)}</p>
          </div>

          {/* Reviews */}
          <div className="mt-3">
            <div className="flex items-center">
              <div className="flex items-center">
                {[0, 1, 2, 3, 4].map((rating) => (
                  <StarIcon
                    key={rating}
                    className={`h-5 w-5 flex-shrink-0 ${
                      product.rating > rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="ml-3 text-sm text-gray-500">
                {product.reviewCount} reviews
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="sr-only">Description</h3>
            <p className="text-base text-gray-700">{product.description}</p>
          </div>

          <div className="mt-8">
            <div>
              <h3 className="text-sm text-text font-medium">Color</h3>
              <div className="mt-2 flex items-center space-x-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center ${
                      selectedColor.name === color.name
                        ? 'ring-2 ring-primary'
                        : 'ring-1 ring-gray-200'
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setSelectedColor(color)}
                  >
                    <span className="sr-only">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-text font-medium">Size</h3>
                <Link href="#" className="text-sm font-medium text-primary hover:text-primary/80">
                  Size guide
                </Link>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    className={`group relative border rounded-md py-3 px-4 flex items-center justify-center text-sm font-medium uppercase ${
                      selectedSize === size
                        ? 'bg-primary text-white'
                        : 'bg-white text-text hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    <span>{size}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-text font-medium">Quantity</h3>
              </div>
              <div className="mt-2 flex items-center">
                <button
                  type="button"
                  className="p-2 border border-gray-300 rounded-md"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <span className="mx-4">{quantity}</span>
                <button
                  type="button"
                  className="p-2 border border-gray-300 rounded-md"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-8">
              <Button
                className="w-full"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
            </div>

            {/* Product features */}
            <div className="mt-10">
              <h3 className="text-sm font-medium text-text">Features</h3>
              <ul className="mt-4 space-y-2">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-center">
                    <svg
                      className="h-5 w-5 text-green-500 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-text">Related Products</h2>
        <div className="mt-6 grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
          {product.relatedProducts.map((relatedProduct) => (
            <div key={relatedProduct.id} className="group relative">
              <div className="w-full min-h-80 bg-gray-200 aspect-square rounded-md overflow-hidden group-hover:opacity-75">
                <Image
                  src={relatedProduct.image}
                  alt={relatedProduct.name}
                  width={400}
                  height={400}
                  className="w-full h-full object-center object-cover"
                />
              </div>
              <div className="mt-4 flex justify-between">
                <div>
                  <h3 className="text-sm text-text">
                    <Link href={`/products/${relatedProduct.id}`}>
                      <span aria-hidden="true" className="absolute inset-0" />
                      {relatedProduct.name}
                    </Link>
                  </h3>
                </div>
                <p className="text-sm font-medium text-text">${relatedProduct.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
