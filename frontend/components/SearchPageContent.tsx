"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from './ProductCard'; 
import Link from 'next/link';

const SearchPageContent: React.FC = () => {
    const searchParams = useSearchParams(); 
    const query = searchParams.get('q') || '';
    
    const userId = searchParams.get('userId') || ''; 
    
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1); 

  
    useEffect(() => {
        setPage(1);
    }, [query]);

    
    const getVisiblePages = () => {
        let startPage = Math.max(1, page - 2);
        let endPage = startPage + 4;
        const pages = [];
        for (let i = startPage; i <= endPage; i++) { pages.push(i); }
        return pages;
    };

   
    const fetchProducts = async (searchQuery: string) => {
        if (!searchQuery) return;
        setLoading(true);
        setProducts([]); 
        setError("");
        
        try {
           
            const response = await fetch(
                `/api/search?q=${encodeURIComponent(searchQuery)}${userId ? `&userId=${userId}` : ''}`
            );
            const result = await response.json();

            console.log("🔍 Live Search Response:", result);

            if (result.success && Array.isArray(result.data)) {
              
                const normalized = result.data.map((item: any) => {
                  
                    let productLink = item.link || "";
                    if (userId && productLink && !productLink.includes('userId=')) {
                        productLink += productLink.includes('?') ? `&userId=${userId}` : `?userId=${userId}`;
                    }

                    return {
                        id: item.id || Math.random().toString(),
                        title: item.name,           
                        image: item.imageUrl,      
                        price: item.price,          
                        source: item.vendor,        
                        link: productLink,          
                        description: `Live result from ${item.vendor}`,
                        rating: 4.5,
                        category: "Live Search"
                    };
                });
                setProducts(normalized);
            } else {
                setProducts([]);
                setError("No fresh items found.");
            }
        } catch (err) {
            console.error("Search Fetch Error:", err);
            setError("Scraper connection failed.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (query) {
            fetchProducts(query);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [query, page]);

    return (
        <div className="max-w-7xl mx-auto px-4 mt-8 pb-20">
            
           
            <div className="mb-8">
                <nav className="text-xs font-medium text-slate-500 mb-4">
                    <Link href="/" className="hover:text-blue-600">Home</Link> / Search
                </nav>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h1 className="text-2xl font-extrabold text-slate-900">
                        Results for <span className="text-blue-600">"{query}"</span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Page <span className="font-bold text-blue-600">{page}</span> • {loading ? "Searching..." : `Found ${products.length} items`}
                    </p>
                </div>
            </div>

           
            <div className="w-full">
                
               
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="bg-white h-96 rounded-2xl border border-slate-100 p-4 animate-pulse">
                                <div className="w-full h-40 bg-slate-200 rounded-xl mb-4"></div>
                                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
                                <div className="h-10 bg-slate-100 rounded-full w-full"></div>
                            </div>
                        ))}
                    </div>
                )}

                
                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8"> 
                        {products.map((product, index) => (
                            <div key={`${product.id}-${index}`} className="h-full animate-[fadeIn_0.5s_ease-in-out]">
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                )}

                
                {!loading && (products.length === 0 || error) && (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <p className="text-slate-400 text-lg font-bold">
                            {error || "Product Not Found "}
                        </p>
                    </div>
                )}

              
                {!loading && products.length > 0 && (
                    <div className="flex justify-center mt-12 gap-2 flex-wrap">
                        <button 
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 font-bold transition"
                        >
                            &laquo; Prev
                        </button>

                        {getVisiblePages().map((num) => (
                            <button
                                key={num}
                                onClick={() => setPage(num)}
                                className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold transition-all border
                                    ${page === num 
                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105' 
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border-gray-300'
                                    }`}
                            >
                                {num}
                            </button>
                        ))}

                        <button 
                            onClick={() => setPage(p => p + 1)}
                            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-gray-100 font-bold transition"
                        >
                            Next &raquo;
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchPageContent;