'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export interface Template {
    id: string;
    name: string;
    description: string;
    type: string;
    thumbnailUrl?: string;
    price?: number;
    currency?: string;
}

export interface CartItem {
    id: string; // Unique ID for this specific cart entry
    template: Template;
    domain?: string;
    domainStatus?: 'available' | 'taken' | null;
    domainScenario?: 'DOMAIN_AND_HOSTING' | 'HOSTING_ONLY' | 'DOMAIN_ONLY' | 'SOFTWARE_ONLY';
    hostingPlan?: string;
    extraServices?: string[];
}

interface CartContextType {
    items: CartItem[];
    addToCart: (template: Template) => void;
    removeFromCart: (itemId: string) => void;
    updateItem: (itemId: string, data: Partial<CartItem>) => void;
    clearCart: () => void;
    cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);

    // Load from local storage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('demosaas_cart');
        if (savedCart) {
            try {
                setItems(JSON.parse(savedCart));
            } catch (e) {
                console.error('Failed to parse cart', e);
            }
        }
    }, []);

    const { data: session } = useSession();

    // Save to local storage on change
    useEffect(() => {
        localStorage.setItem('demosaas_cart', JSON.stringify(items));
    }, [items]);

    // Sync auth token to localStorage for apiClient
    useEffect(() => {
        if (session?.accessToken) {
            localStorage.setItem('auth_token', session.accessToken as string);
        } else if (session === null) {
            localStorage.removeItem('auth_token');
        }
    }, [session]);

    const generateId = () => {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    };

    const addToCart = (template: Template) => {
        if (!session) {
            window.location.href = '/login';
            return;
        }

        const newItem: CartItem = {
            id: generateId(),
            template,
        };
        setItems((prev) => [...prev, newItem]);
    };

    const removeFromCart = (itemId: string) => {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
    };

    const updateItem = (itemId: string, data: Partial<CartItem>) => {
        setItems((prev) =>
            prev.map((item) => (item.id === itemId ? { ...item, ...data } : item))
        );
    };

    const clearCart = () => {
        setItems([]);
    };

    return (
        <CartContext.Provider
            value={{
                items,
                addToCart,
                removeFromCart,
                updateItem,
                clearCart,
                cartCount: items.length,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
