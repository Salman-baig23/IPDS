"use client";

import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import { Loader2, FireExtinguisher, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const HotDeals = () => {
   
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeals = async () => {
            try {
                // 🚀 FIXED: Cache-Busting timestamp add kar diya hai taake browser memory clear rahe
                const res = await fetch(`/api/products/deals?t=${Date.now()}`);
                const data = await res.json();
                if (data.success) {
                    setDeals(data.products.slice(0, 4));
                }
            } catch (error) {
                console.error("Home deals error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDeals();
    }, []);

    if (loading) return (
        <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-red-500" size={32} />
        </div>
    );

    if (deals.length === 0) return null;

    return (
        <section className="py-12 bg-white">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg text-red-600">
                        <FireExtinguisher size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Hot Price Drops</h2>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Limited time offers</p>
                    </div>
                </div>
                <Link href="/price-alerts" className="text-sm font-black text-red-500 hover:text-slate-900 transition-colors flex items-center gap-1 group">
                    VIEW ALL <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {deals.map((product) => (
                    <ProductCard key={product._id || product.id} product={product} />
                ))}
            </div>
        </section>
    );
};

export default HotDeals;