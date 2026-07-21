"use client";

import React, { useState, useEffect, Suspense } from 'react';
import ProductCard from '@/components/ProductCard'; 
import { Loader2, Sparkles, Lock } from 'lucide-react'; 
import Link from 'next/link';
import { useChat } from "@/context/ChatContext"; 
import { useSearchParams } from 'next/navigation'; 
import { useSession } from "next-auth/react"; 

function ForYouContent() {
    const { data: session, status } = useSession(); 
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { setProductContext } = useChat();
    
    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const searchParams = useSearchParams();
    const searchQuery = searchParams.get("search");

    const fetchData = async (pageNum: number) => {
        if (status === "loading") return;
        setLoading(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        try {
            if (searchQuery) {
                const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
                const data = await res.json();
                setProducts(data.data || []);
                setTotalPages(1); 
            } 
            else if (session?.user) {
                // @ts-ignore
                const userId = session.user.id || session.user._id;
                
                const res = await fetch(`/api/for-you?userId=${userId}&page=${pageNum}`);
                const data = await res.json();
                
                if (data.success) {
                    setProducts(data.products || []);
                    setTotalPages(data.totalPages || 1);
                }
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (products && products.length > 0) {
            setProductContext({
                title: "AI Recommendations Page",
                price: "N/A",
                currentPageType: "recommendations",
           
                displayedProducts: products.slice(0, 15).map((p: any) => ({
                    title: p.title,
                    price: p.price,
                   
                    reason: p.relatedKeyword ? `Based on your interest in ${p.relatedKeyword}` : "Recommended for you"
                }))
            });
        }
    }, [products, setProductContext]); 

    useEffect(() => {
        if (status === "unauthenticated" && !searchQuery) {
            setLoading(false);
        } else {
            fetchData(page);
        }
    
    }, [page, status, session?.user?.email, searchQuery]);

    const getVisiblePages = () => {
        let startPage = Math.max(1, page - 2);
        let endPage = Math.min(startPage + 4, totalPages);
        if (endPage - startPage < 4) startPage = Math.max(1, endPage - 4);
        
        const pages = [];
        for (let i = startPage; i <= endPage; i++) {
            if (i > 0 && i <= totalPages) pages.push(i);
        }
        return pages;
    };

    if (status === "unauthenticated" && !searchQuery) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Login Required</h2>
                    <p className="text-slate-500 mb-6">Sign in to view your personalized recommendations.</p>
                    <Link href="/auth/signin" className="block w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition">
                        Sign In Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 mt-5 pt-5 pb-20 bg-white min-h-screen">
            
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 border-b border-gray-200 pb-4 gap-4">
                {/* <div>
                    <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                        <Sparkles className="text-purple-600" /> Recommended For You
                    </h2>
                </div> */}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="bg-white h-96 rounded-2xl border border-slate-100 p-4 animate-pulse">
                            <div className="w-full h-48 bg-slate-200 rounded-xl mb-4"></div>
                            <div className="h-4 bg-slate-200 w-3/4 mb-2"></div>
                            <div className="h-4 bg-slate-200 w-1/2"></div>
                        </div>
                    ))
                ) : products.length > 0 ? (
                    products.map((product: any, index: number) => (
                        
                        <div key={`${product.id || product._id || index}-${status}`} className="animate-[fadeIn_0.5s_ease-in-out]">
                            <ProductCard product={product} />
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="text-gray-500 text-lg mb-4">
                            {searchQuery ? `No matches found for "${searchQuery}"` : "No recommendations found. Search to build history!"}
                        </p>
                        <Link href="/" className="text-blue-600 hover:underline font-bold">
                            Go Home
                        </Link>
                    </div>
                )}
            </div>

           
            {totalPages > 1 && (
                <div className="flex justify-center mt-12 gap-2 flex-wrap">
                    <button 
                        onClick={() => setPage(p => Math.max(1, p - 1))} 
                        disabled={page === 1 || loading} 
                        className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 font-medium text-slate-700 disabled:cursor-not-allowed"
                    >
                        &laquo; Prev
                    </button>
                    
                    {getVisiblePages().map((num) => (
                        <button 
                            key={num} 
                            onClick={() => setPage(num)} 
                            disabled={loading} 
                            className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold transition-all border
                                ${page === num 
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-md transform scale-105' 
                                    : 'bg-white text-gray-600 hover:bg-gray-100 border-gray-300'
                                }`}
                        >
                            {num}
                        </button>
                    ))}
                    
                    <button 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                        disabled={page === totalPages || loading} 
                        className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 font-medium text-slate-700 disabled:cursor-not-allowed"
                    >
                        Next &raquo;
                    </button>
                </div>
            )}
        </div>
    );
}

export default function ForYouPage() {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <ForYouContent />
        </Suspense>
    );
}