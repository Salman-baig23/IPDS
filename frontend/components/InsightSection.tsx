"use client";

import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard'; 
import { useSession } from "next-auth/react";
import Link from 'next/link';
import { Loader2 } from "lucide-react";

const InsightsSection: React.FC = () => {
    const { data: session } = useSession();
    const [mounted, setMounted] = useState(false);
    const [sections, setSections] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const normalizeData = (data: any[]) => {
        if (!data) return [];
        return data.map((item: any) => ({
            id: item._id || item.id,
            title: item.title,
            image: item.image,
            price: item.price,
            source: item.source || "Global Store",
            link: item.link || "#",
            category: item.category,
            avgRating: item.rating || 4.5,
            prices: [{ vendor: item.source, price: item.price, link: item.link }]
        }));
    };

    useEffect(() => {
        setMounted(true);
        const fetchAllData = async () => {
            try {
                const userId = session?.user?.id || null;
                const res = await fetch(`/api/home/sections?userId=${userId}&t=${Date.now()}`, {
                    cache: 'no-store',
                    next: { revalidate: 0 }
                });
                const result = await res.json();
                
                if (result.success) {
                    setSections({
                        trending: normalizeData(result.data.trending),
                        bestSelling: normalizeData(result.data.bestSelling),
                        newArrivals: normalizeData(result.data.newIn),
                        forYou: normalizeData(result.data.forYou)
                    });
                }
            } catch (err) {
                console.error("Fetch Error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, [session]);

    if (!mounted) return null;

    const ProductRow = ({ title, icon, data, colorClass, linkTo }: any) => {
        if (!data || data.length === 0) return null;
        return (
            <div className="mb-8 md:mb-16 border-b border-slate-200 pb-6 md:pb-10 last:border-0">
                <div className="flex justify-between items-center mb-4 md:mb-6 px-4">
                    <h3 className={`text-lg md:text-2xl font-bold flex items-center ${colorClass}`}>
                        <i className={`bi ${icon} mr-2`}></i> {title}
                    </h3>
                    <Link 
                        href={linkTo} 
                        className="text-xs md:text-sm font-bold text-slate-500 hover:text-slate-900 transition flex items-center group bg-white px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-slate-200 hover:border-slate-900"
                    >
                        See All <i className="bi bi-arrow-right ml-2 transition-transform group-hover:translate-x-1"></i>
                    </Link>
                </div>

               
                <div className="flex overflow-x-auto gap-3 md:gap-5 pb-4 md:pb-8 px-4 snap-x mandatory scroll-smooth no-scrollbar">
                    {data.map((product: any) => (
                        <div 
                            key={product.id} 
                            className="min-w-[170px] max-w-[170px] sm:min-w-[220px] sm:max-w-[220px] md:min-w-[280px] md:max-w-[280px] h-full snap-start hover:-translate-y-1 transition-transform duration-300"
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <section className="py-10 md:py-20 bg-slate-50/50">
            <div className="max-w-[1400px] mx-auto">
                <div className="text-center mb-8 md:mb-16 px-4">
                    <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 mb-2 md:mb-4">Market Insights</h2>
                    <p className="text-sm md:text-lg text-slate-500 max-w-2xl mx-auto">
                        Top picks from Daraz, eBay & Flipkart. 
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="animate-spin text-slate-400" size={40} />
                    </div>
                ) : (
                    <>
                       
                        {session && sections?.forYou?.length > 0 && (
                            <ProductRow title="For You" icon="bi-magic" colorClass="text-purple-600" data={sections.forYou} linkTo="/recommendations" />
                        )}

                       
                        <ProductRow title="Trending Now" icon="bi-fire" colorClass="text-orange-600" data={sections?.trending} linkTo="/trending" />

                        
                        <ProductRow title="Best Sellers" icon="bi-trophy-fill" colorClass="text-yellow-600" data={sections?.bestSelling} linkTo="/best-selling" />

                       
                        <ProductRow title="Fresh Arrivals" icon="bi-stars" colorClass="text-blue-600" data={sections?.newArrivals} linkTo="/new-in" />
                    </>
                )}
            </div>

            {!session && !loading && (
                <div className="mt-6 md:mt-10 px-4">
                    <div className="max-w-md mx-auto text-center">
                        <p className="text-sm text-slate-700 mb-2">See personalized recommendations</p>
                        <Link href="/auth/signin">
                            <button className="w-full max-w-[250px] bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-2 px-6 rounded-md shadow-sm border border-yellow-500 transition-colors mb-3 text-sm">
                                Sign in
                            </button>
                        </Link>
                        <div className="text-xs text-slate-600">
                            New customer? 
                            <Link href="/auth/signup" className="text-blue-700 hover:text-orange-700 hover:underline ml-1 font-semibold">
                                Start here.
                            </Link>
                        </div>
                    </div>
                </div>
            )}
            
            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </section>
    );
};

export default InsightsSection;