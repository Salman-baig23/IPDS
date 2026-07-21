"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext'; 
import { useCurrency } from '@/context/CurrencyContext'; 
import { useSession } from "next-auth/react"; 
import { useChat } from "@/context/ChatContext";
import { Loader2, ShoppingCart, ExternalLink, Bell, Tag, Flame, Sparkles } from 'lucide-react';

const PriceAlertsContent: React.FC = () => {
    const { addToCart } = useCart();
    const { convertPrice } = useCurrency();
    const { data: session } = useSession(); 
    
    const { setProductContext } = useChat();

    const [alerts, setAlerts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Filters logic rakhi hai taake data fetch sahi ho, lekin buttons hata diye hain
    const [activePillFilter, setActivePillFilter] = useState('All');
    const [activeMoreFilter, setActiveMoreFilter] = useState('All');

    // ==========================================
    // INFINITE SCROLL STATES & REFS
    // ==========================================
    const [moreProducts, setMoreProducts] = useState<any[]>([]);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const loaderRef = useRef(null);

    const [isMounted, setIsMounted] = useState(false);
    
    useEffect(() => { 
        setIsMounted(true);
        const fetchAlerts = async () => {
            setLoading(true);
            try {
                // 🚀 Cache-Busting: ?t=${Date.now()} add kiya hai
                const res = await fetch(`/api/products/deals?t=${Date.now()}`); 
                const data = await res.json();
                
                if (data.success) {
                    setAlerts(data.products || []);
                }
            } catch (error) {
                console.error("Error loading deals:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAlerts();
    }, []);

    useEffect(() => {
        const fetchMoreProducts = async () => {
            if (!isMounted) return;
            setLoadingMore(true);
            try {
                const res = await fetch('/api/products'); 
                const data = await res.json();
                if (data.success && data.products) {
                    const shuffled = data.products.sort(() => 0.5 - Math.random());
                    const newProducts = shuffled.slice(0, 8);
                    setMoreProducts(prev => [...prev, ...newProducts]);
                }
            } catch (error) {
                console.error("Error loading more products:", error);
            } finally {
                setLoadingMore(false);
            }
        };
        fetchMoreProducts();
    }, [page, isMounted]);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            if (target.isIntersecting && !loadingMore) {
                setPage(prev => prev + 1);
            }
        }, {
            root: null,
            rootMargin: '100px', 
            threshold: 0.1
        });

        if (loaderRef.current) {
            observer.observe(loaderRef.current);
        }

        return () => {
            if (loaderRef.current) observer.unobserve(loaderRef.current);
        };
    }, [loadingMore]);

    const getMockCategory = (id: string) => {
        if (!id) return 'New In';
        let hash = 0;
        for (let i = 0; i < id.length; i++) {
            hash = id.charCodeAt(i) + ((hash << 5) - hash);
        }
        hash = Math.abs(hash);
        if (!session) {
            const types = ['Best Selling', 'Trending', 'New In'];
            return types[hash % 3];
        } else {
            const types = ['Best Selling', 'Trending', 'For You', 'New In'];
            return types[hash % 4];
        }
    };

    const filteredAlerts = useMemo(() => {
        return alerts.filter(item => {
            if (activePillFilter === 'All') return true;
            return getMockCategory(item._id) === activePillFilter;
        });
    }, [activePillFilter, alerts, session]);

    const filteredMoreProducts = useMemo(() => {
        return moreProducts.filter(item => {
            if (activeMoreFilter === 'All') return true;
            return getMockCategory(item._id) === activeMoreFilter;
        });
    }, [activeMoreFilter, moreProducts, session]);

    useEffect(() => {
        if (!loading && filteredAlerts.length > 0) {
            setProductContext({
                title: "Price Drops & Deals Page",
                price: "N/A",
                currentPageType: "deals",
                activeFilter: activePillFilter,
                displayedProducts: filteredAlerts.slice(0, 12).map(item => ({
                    title: item.title,
                    price: item.price,
                    discount: Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100) + "% OFF",
                    source: item.source
                }))
            });
        }
    }, [filteredAlerts, loading, activePillFilter, setProductContext]);

    const handleAddToCart = (item: any) => {
        addToCart({ 
            id: item._id, 
            name: item.title, 
            price: item.price, 
            image: item.image 
        }, 1);
    };
    
    if (!isMounted) return null;

    if (loading && alerts.length === 0) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 bg-slate-50/50">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Flame size={20} className="text-orange-500 animate-pulse" />
                </div>
            </div>
            <p className="text-slate-500 font-bold tracking-widest text-sm uppercase animate-pulse">Scanning Live Market...</p>
        </div>
    );

    return (
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-10 pb-24 bg-white">
           
            <div className="flex flex-col xl:flex-row items-end justify-between gap-8 mb-16 border-b border-slate-100 pb-10">
                <div className="flex items-start gap-6">
                    <div className="p-5 bg-linear-to-br from-yellow-400 to-orange-500 rounded-4xl shadow-xl shadow-orange-200 rotate-3 hover:rotate-0 transition-transform duration-500">
                        <Bell className="text-white fill-white" size={32} />
                    </div>
                    <div>
                        <h2 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tighter mb-2">
                            Price Drops
                        </h2>
                        <p className="text-lg text-slate-500 font-medium max-w-lg leading-relaxed">
                            AI-detected discounts updated in real-time. Grab them before they expire.
                        </p>
                    </div>
                </div>
            </div>

            {/* ✂️ FILTERS REMOVED AS REQUESTED */}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredAlerts.length > 0 ? (
                    filteredAlerts.map(item => {
                        const dropPercent = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
                        return (
                            <div key={item._id} className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-2 flex flex-col relative overflow-hidden">
                                <div className="absolute top-5 right-5 z-10 flex gap-2">
                                    <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg shadow-red-200 flex items-center gap-1 animate-in zoom-in duration-300">
                                        <Tag size={10} className="fill-current" /> {dropPercent}% OFF
                                    </div>
                                </div>

                                <div className="h-64 p-8 bg-slate-50/50 group-hover:bg-slate-100/50 transition-colors flex items-center justify-center relative">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,white_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                    <img 
                                        src={item.image} 
                                        alt={item.title} 
                                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110 drop-shadow-xl" 
                                    />
                                    <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1 rounded-lg border border-slate-200/50 text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">
                                        {item.source}
                                    </div>
                                </div>

                                <div className="p-7 flex flex-col gap-4 grow">
                                    <div className="grow">
                                        <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                                            {item.title}
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {item.category && (Array.isArray(item.category) ? item.category : [item.category]).slice(0,2).map((c:string, i:number) => (
                                                <span key={i} className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{c}</span>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className="pt-4 border-t border-dashed border-slate-100">
                                        <div className="flex items-end justify-between mb-5">
                                            <div>
                                                <p className="text-xs text-slate-400 line-through font-bold mb-0.5">{convertPrice(item.originalPrice)}</p>
                                                <p className="text-2xl font-black text-slate-900 tracking-tight">{convertPrice(item.price)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wide">You Save</p>
                                                <p className="text-sm font-black text-emerald-600">{convertPrice(item.originalPrice - item.price)}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-5 gap-3">
                                            <button 
                                                onClick={() => handleAddToCart(item)} 
                                                className="col-span-4 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-slate-200 hover:shadow-blue-200 flex items-center justify-center gap-2 active:scale-95"
                                            >
                                                <ShoppingCart size={18} /> Add to Cart
                                            </button>
                                            <Link 
                                                href={`/product/details?id=${item._id}`} 
                                                target="_blank" 
                                                className="col-span-1 flex items-center justify-center rounded-2xl border-2 border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900 transition-all"
                                            >
                                                <ExternalLink size={20} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-40 flex flex-col items-center justify-center text-center">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
                            <Tag className="text-slate-300" size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 mb-3">No active deals found</h3>
                    </div>
                )}
            </div>

            {/* INFINITE SCROLL PRODUCTS GRID */}
            <div className="mt-24 pt-16 border-t-2 border-dashed border-slate-100">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Sparkles className="text-blue-500" size={28} /> More For You
                    </h2>
                </div>

                {/* ✂️ MORE FOR YOU FILTERS ALSO REMOVED */}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredMoreProducts.map((item, index) => {
                        return (
                            <div key={`${item._id}-${index}`} className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-2 flex flex-col relative overflow-hidden">
                                
                                <div className="h-64 p-8 bg-slate-50/50 group-hover:bg-slate-100/50 transition-colors flex items-center justify-center relative">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,white_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                    <img 
                                        src={item.image} 
                                        alt={item.title} 
                                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110 drop-shadow-xl" 
                                    />
                                    <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1 rounded-lg border border-slate-200/50 text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">
                                        {item.source || 'Vendor'}
                                    </div>
                                </div>

                                <div className="p-7 flex flex-col gap-4 grow">
                                    <div className="grow">
                                        <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                                            {item.title}
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {item.category && (Array.isArray(item.category) ? item.category : [item.category]).slice(0,2).map((c:string, i:number) => (
                                                <span key={i} className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{c}</span>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className="pt-4 border-t border-dashed border-slate-100">
                                        <div className="flex items-end justify-between mb-5">
                                            <div>
                                                <p className="text-xs text-transparent mb-0.5 select-none">No Deal</p>
                                                <p className="text-2xl font-black text-slate-900 tracking-tight">{convertPrice(item.price)}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-5 gap-3">
                                            <button 
                                                onClick={() => handleAddToCart(item)} 
                                                className="col-span-4 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-slate-200 hover:shadow-blue-200 flex items-center justify-center gap-2 active:scale-95"
                                            >
                                                <ShoppingCart size={18} /> Add to Cart
                                            </button>
                                            <Link 
                                                href={`/product/details?id=${item._id}`} 
                                                target="_blank" 
                                                className="col-span-1 flex items-center justify-center rounded-2xl border-2 border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900 transition-all"
                                            >
                                                <ExternalLink size={20} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div ref={loaderRef} className="w-full flex justify-center items-center py-12 mt-4">
                    {loadingMore && (
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="animate-spin text-blue-500" size={32} />
                            <span className="text-sm font-bold text-slate-400 tracking-widest uppercase animate-pulse">Loading more products...</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PriceAlertsContent;