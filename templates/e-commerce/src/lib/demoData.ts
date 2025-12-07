// Demo data for e-commerce template admin
export interface DemoProduct {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    salePrice?: number;
    image: string;
    category: string;
    stock: number;
    sku: string;
    status: 'active' | 'draft' | 'out-of-stock';
}

export interface DemoOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    items: number;
    createdAt: string;
}

export interface DemoCustomer {
    id: string;
    name: string;
    email: string;
    orders: number;
    totalSpent: number;
    joinedAt: string;
}

// Mock products
export const demoProducts: DemoProduct[] = [
    {
        id: '1',
        name: 'Premium Wireless Headphones',
        slug: 'premium-wireless-headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: 299.99,
        salePrice: 249.99,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
        category: 'Electronics',
        stock: 45,
        sku: 'WH-001',
        status: 'active',
    },
    {
        id: '2',
        name: 'Smart Watch Pro',
        slug: 'smart-watch-pro',
        description: 'Advanced smartwatch with health tracking features',
        price: 399.99,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
        category: 'Electronics',
        stock: 0,
        sku: 'SW-002',
        status: 'out-of-stock',
    },
    {
        id: '3',
        name: 'Leather Laptop Bag',
        slug: 'leather-laptop-bag',
        description: 'Premium leather bag for 15" laptops',
        price: 159.99,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
        category: 'Accessories',
        stock: 23,
        sku: 'LB-003',
        status: 'active',
    },
];

// Mock orders
export const demoOrders: DemoOrder[] = [
    {
        id: '1',
        orderNumber: 'ORD-2024-001',
        customerName: 'John Smith',
        customerEmail: 'john@example.com',
        total: 549.98,
        status: 'processing',
        items: 2,
        createdAt: '2024-03-15T10:30:00Z',
    },
    {
        id: '2',
        orderNumber: 'ORD-2024-002',
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah@example.com',
        total: 299.99,
        status: 'shipped',
        items: 1,
        createdAt: '2024-03-14T14:20:00Z',
    },
    {
        id: '3',
        orderNumber: 'ORD-2024-003',
        customerName: 'Mike Wilson',
        customerEmail: 'mike@example.com',
        total: 159.99,
        status: 'delivered',
        items: 1,
        createdAt: '2024-03-13T09:15:00Z',
    },
];

// Mock customers
export const demoCustomers: DemoCustomer[] = [
    {
        id: '1',
        name: 'John Smith',
        email: 'john@example.com',
        orders: 5,
        totalSpent: 1249.95,
        joinedAt: '2024-01-15',
    },
    {
        id: '2',
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        orders: 3,
        totalSpent: 899.97,
        joinedAt: '2024-02-01',
    },
];

export const demoStoreSettings = {
    storeName: 'My Online Store',
    tagline: 'Quality products, great prices',
    currency: 'USD',
    taxRate: 8.5,
    shippingFee: 9.99,
};

export class DemoEcommerceDataService {
    private static productsCache = [...demoProducts];
    private static ordersCache = [...demoOrders];
    private static customersCache = [...demoCustomers];

    // Products
    static getProducts() {
        return this.productsCache;
    }

    static getProduct(id: string) {
        return this.productsCache.find(p => p.id === id);
    }

    static addProduct(product: Omit<DemoProduct, 'id'>) {
        const newProduct: DemoProduct = {
            ...product,
            id: Date.now().toString(),
        };
        this.productsCache.push(newProduct);
        return newProduct;
    }

    static updateProduct(id: string, updates: Partial<DemoProduct>) {
        const index = this.productsCache.findIndex(p => p.id === id);
        if (index === -1) return null;

        this.productsCache[index] = {
            ...this.productsCache[index],
            ...updates,
        };
        return this.productsCache[index];
    }

    static deleteProduct(id: string) {
        const index = this.productsCache.findIndex(p => p.id === id);
        if (index === -1) return false;

        this.productsCache.splice(index, 1);
        return true;
    }

    // Orders
    static getOrders() {
        return this.ordersCache;
    }

    static updateOrderStatus(id: string, status: DemoOrder['status']) {
        const order = this.ordersCache.find(o => o.id === id);
        if (order) {
            order.status = status;
        }
        return order;
    }

    // Customers
    static getCustomers() {
        return this.customersCache;
    }

    static resetData() {
        this.productsCache = [...demoProducts];
        this.ordersCache = [...demoOrders];
        this.customersCache = [...demoCustomers];
    }
}
