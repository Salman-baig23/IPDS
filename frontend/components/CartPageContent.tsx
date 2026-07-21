"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext'; 
import { useCurrency } from "@/context/CurrencyContext";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const CartPageContent: React.FC = () => {
    const router = useRouter(); 
    
    const { status } = useSession({
        required: true,
        onUnauthenticated() {
            router.push("/auth/signin");
        },
    });

    const { cartItems: items, updateQuantity, removeFromCart } = useCart(); 
    const { convertPrice } = useCurrency();
    
    const [activeId, setActiveId] = useState<string | null>(null);
    // --- PROFESSIONAL CLOUD FETCH LOGIC START (Addition) ---
    const [isSyncing, setIsSyncing] = useState(true);

    useEffect(() => {
        const fetchInitialCart = async () => {
            try {
               
                const res = await fetch('/api/cart'); 
                const data = await res.json();
              
            } catch (error) {
                console.error("Cloud Fetch Error:", error);
            } finally {
                setIsSyncing(false);
            }
        };
        fetchInitialCart();
    }, []);
  
    useEffect(() => {
        const syncCartToDB = async () => {
            if (items.length >= 0) {
                try {
                    
                    await fetch('/api/cart', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ items }) 
                    });
                } catch (error) {
                    console.error("Database Sync Error:", error);
                }
            }
        };

        const timer = setTimeout(syncCartToDB, 1000);
        return () => clearTimeout(timer);
    }, [items]);
  

    useEffect(() => {
        if (items.length > 0 && !activeId) {
            setActiveId(items[0].id);
        }
    }, [items]);

    
    const activeItem = items.find(i => i.id === activeId) || items[0];

    const handleQuantityUpdate = (id: string, newQty: number) => {
        if (newQty >= 1) {
            updateQuantity(id, newQty);
            setActiveId(id); 
        }
    };

  
    if (isSyncing || status === "loading") {
        return (
            <div className="max-w-7xl mx-auto px-4 mt-20 text-center flex flex-col items-center min-h-[50vh] justify-center">
                <div className="w-10 h-10 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Syncing with your cloud account...</p>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="max-w-6xl mx-auto px-4 mt-5 pt-20 text-center min-h-[60vh] flex flex-col justify-center items-center">
                <h1 className="text-3xl font-extrabold text-slate-800 mb-4">Your Cart is Empty</h1>
                <Link href="/" className="bg-slate-900 text-white font-bold py-3 px-8 rounded-full shadow-lg">
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-5 pb-20 font-sans">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-200 pb-4">
                <span className="text-3xl">🛒</span>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Shopping Cart</h1>
                <span className="text-sm bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-bold ml-auto uppercase tracking-widest">
                    {items.length} Items
                </span>
            </div>
            
           
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                
              
                <div className="lg:w-2/3 space-y-4">
                    {items.map(item => (
                        <div 
                            key={item.id} 
                           
                            onMouseEnter={() => setActiveId(item.id)}
                            className={`flex flex-col sm:flex-row items-center bg-white p-5 rounded-2xl shadow-sm border transition-all duration-300 ${activeId === item.id ? 'border-blue-500 shadow-md' : 'border-slate-100'}`}
                        >
                            <div className="w-24 h-24 bg-white rounded-xl shrink-0 flex items-center justify-center border border-slate-100 overflow-hidden">
                                <img src={(item as any).image} alt={item.name} className="w-full h-full object-contain p-2" />
                            </div>

                            <div className="grow px-6 text-center sm:text-left w-full">
                                <h3 className="text-md font-bold text-slate-900 mb-1 leading-tight">{item.name}</h3>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-2">
                                    VENDOR: <span className="text-blue-500 font-bold">{(item as any).source || 'MARKETPLACE'}</span>
                                </p>
                            </div>

                            <div className="flex items-center justify-between w-full sm:w-auto gap-6 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0">
                                
                               
                                <div className="text-lg font-black text-slate-900 hidden sm:block w-40 text-right">
                                    {convertPrice(item.price * item.quantity)}
                                </div>

                                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-1 shadow-sm">
                                    <button 
                                        onClick={() => handleQuantityUpdate(item.id, item.quantity - 1)} 
                                        className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 font-bold text-xl"
                                        disabled={item.quantity <= 1}
                                    >-</button>
                                    
                                    <span className="w-10 text-center text-sm font-black text-slate-800">{item.quantity}</span>
                                    
                                    <button 
                                        onClick={() => handleQuantityUpdate(item.id, item.quantity + 1)} 
                                        className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 font-bold text-xl"
                                    >+</button>
                                </div>

                                <button className="text-slate-300 hover:text-red-500 transition-colors p-2" onClick={() => removeFromCart(item.id)}>
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

             
                {activeItem && (
                    <div className="lg:w-1/3 w-full sticky top-24">
                        <div className="bg-slate-900 p-8 rounded-4xl shadow-2xl text-white overflow-hidden relative">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
                            
                            <h2 className="text-xl font-black uppercase tracking-tighter mb-8 flex items-center gap-2">
                                 Summary <div className="h-1 w-12 bg-blue-500 rounded-full"></div>
                            </h2>
                            
                            <div className="space-y-4 mb-8 border-b border-slate-800 pb-8">
                                <div className="flex justify-between text-slate-400 text-sm font-bold uppercase tracking-widest">
                                    <span>Item Subtotal</span>
                                    <span className="text-white font-black">{convertPrice(activeItem.price * activeItem.quantity)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400 text-sm font-bold uppercase tracking-widest items-center">
                                    <span>Shipping</span>
                                    <span className="text-[10px] text-blue-400 font-black text-right leading-tight uppercase">
                                        Confirm at <br/> {((activeItem as any).source || 'the respective').toUpperCase()}'S SITE
                                    </span>
                                </div>
                            </div>
                            
                            <div className="mb-6">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Grand Total</span>
                                    <span className="text-3xl font-black text-white">{convertPrice(activeItem.price * activeItem.quantity)}</span>
                                </div>
                            </div>

                            
                            {((activeItem as any).link) && (
                                <a 
                                    href={(activeItem as any).link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 mb-6 shadow-lg shadow-blue-500/20 group"
                                >
                                    GO TO {(activeItem as any).source || 'STORE'} 
                                    <ExternalLink size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </a>
                            )}

                            <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl p-5 text-center shadow-inner">
                                <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                                    Redirection estimate for <span className="text-blue-400 font-bold uppercase underline underline-offset-4 decoration-blue-500/50">{(activeItem as any).source || 'the respective'}</span>. Final price confirmed at checkout.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


const Trash2 = ({size}: {size: number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>;
const ExternalLink = ({size, className}: {size: number, className?: string}) => <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;

export default CartPageContent;