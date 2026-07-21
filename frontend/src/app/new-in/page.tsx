"use client";

import React, { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard'; 
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useChat } from "@/context/ChatContext";

import { useSession } from "next-auth/react"; 

export default function NewInPage() {
  const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [sourceInfo, setSourceInfo] = useState("Database");
    const { setProductContext } = useChat();
    const { data: session, status } = useSession();


    const getVisiblePages = () => {
        let startPage = Math.max(1, page - 2);
        let endPage = Math.min(startPage + 4, totalPages);
        
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        const pages = [];
        for (let i = startPage; i <= endPage; i++) {
            if (i > 0) pages.push(i);
        }
        return pages;
    };

 
    const fetchProducts = async (pageNum: number) => {
        setLoading(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        try {
          
            let userId = "guest";
            if (status === "authenticated" && session?.user) {
                // @ts-ignore
                userId = session.user.id || session.user._id || "guest";
            }

            const response = await fetch(`/api/products/general?type=new-in&page=${pageNum}&userId=${userId}`);
            const result = await response.json();

            if (result.success) {
                setProducts(result.products || []);
                setTotalPages(result.totalPages || 1);
               
                setSourceInfo("Loaded from Database");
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
        title: "New In Products", 
        price: "N/A",
       
        displayedProducts: products.slice(0, 15).map(p => ({
          title: p.title,
          price: p.price,
          source: p.source
        }))
      });
    }
  }, [products, setProductContext]);

  
    useEffect(() => {
        if (status !== "loading") {
            fetchProducts(page);
        }
    }, [page, status]);

    return (
        <div className="max-w-7xl mx-auto px-4 mt-5 pt-5 pb-20 bg-white min-h-screen">
            
          
            <div className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
                {/* <div>
                    <h2 className="text-3xl font-bold text-slate-900">New Arrivals</h2>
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
                      
                        <div key={`${product._id || product.id}-${status}`} className="animate-[fadeIn_0.5s_ease-in-out]">
                            <ProductCard product={product} />
                        </div>
                    ))
                ) : (
                    
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="text-gray-500 text-lg mb-4">No new products found.</p>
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
                        disabled={page >= totalPages || loading}
                        className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 font-medium text-slate-700 disabled:cursor-not-allowed"
                    >
                        Next &raquo;
                    </button>

                </div>
            )}
        </div>
    );
}