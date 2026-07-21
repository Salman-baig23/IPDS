"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react'; 
import { useSession } from "next-auth/react";

import toast from 'react-hot-toast'; 


export interface CartItem {
    id: string;
    name: string;
    price: number;
    image: string;
    source?: string;  
    quantity: number;
    link?: string;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (item: Omit<CartItem, 'quantity'>, quantityToAdd: number) => void;
    removeFromCart: (id: string) => void;
    updateQuantity: (id: string, newQuantity: number) => void;
    cartCount: number;
    loading?: boolean; 
    clearCart: () => void; 
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { data: session, status } = useSession(); 
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true); 
    
  
    const preventSync = useRef(false);

  
    useEffect(() => {
        const fetchCartFromDB = async () => {
            if (status === "authenticated") {
                try {
                    // @ts-ignore
                    const userId = session?.user?.id || session?.user?._id;
                    const res = await fetch(`/api/cart?userId=${userId}`); 
                    const data = await res.json();
                    
                    if (data.items) {
                        preventSync.current = true; 
                        setCartItems(data.items);
                        setTimeout(() => preventSync.current = false, 500);
                    }
                } catch (error) {
                    console.error("Cart fetch error:", error);
                } finally {
                    setLoading(false);
                }
            } else if (status === "unauthenticated") {
                const saved = localStorage.getItem('ipds_cart');
                if (saved) setCartItems(JSON.parse(saved));
                setLoading(false);
            }
        };
        fetchCartFromDB();
    }, [status, session]);

    // MULTI-TAB SYNC
    useEffect(() => {
        const syncAcrossTabs = (e: StorageEvent) => {
            if (e.key === 'ipds_cart') {
                if (!e.newValue || e.newValue === '[]') {
                    setCartItems([]); 
                } else {
                    setCartItems(JSON.parse(e.newValue));
                }
            }
        };
        window.addEventListener('storage', syncAcrossTabs);
        return () => window.removeEventListener('storage', syncAcrossTabs);
    }, []);

   
    useEffect(() => {
       
        if (!loading && status === "authenticated" && !preventSync.current) {
            const syncCart = async () => {
                // @ts-ignore
                const userId = session?.user?.id || session?.user?._id;
                
                await fetch('/api/cart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, items: cartItems })
                });
                localStorage.setItem('ipds_cart', JSON.stringify(cartItems));
            };
            const timer = setTimeout(syncCart, 1000); 
            return () => clearTimeout(timer);
        }
    }, [cartItems, loading, status, session]);

    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const addToCart = (item: Omit<CartItem, 'quantity'>, quantityToAdd: number = 1) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(i => i.id === item.id);
            if (existingItem) {
                return prevItems.map(i =>
                    i.id === item.id ? { ...i, quantity: i.quantity + quantityToAdd } : i
                );
            } else {
                return [...prevItems, { ...item, quantity: quantityToAdd }];
            }
        });

        
        toast.success(`${item.name} added to cart!`, {
            style: {
                borderRadius: '12px',
                background: '#0f172a',
                color: '#fff',
                fontWeight: 'bold',
            },
            iconTheme: {
                primary: '#3b82f6', 
                secondary: '#fff',
            },
        });
    };

    const updateQuantity = (id: string, newQuantity: number) => {
        if (newQuantity < 1) return;
        setCartItems(prevItems => 
            prevItems.map(item => item.id === id ? { ...item, quantity: newQuantity } : item)
        );
    };

    const removeFromCart = (id: string) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    };


    const clearCart = () => {
        preventSync.current = true; 
        setCartItems([]);
        localStorage.removeItem('ipds_cart'); 
        localStorage.setItem('ipds_cart', '[]');
    };

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, cartCount, loading, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};