"use client";
import React, { useEffect, useState, useRef, useCallback } from 'react';
import ProductCard from './ProductCard'; 
import { Loader2 } from "lucide-react";

interface RelatedProps {
    currentProduct: any;
}

const RelatedProducts: React.FC<RelatedProps> = ({ currentProduct }) => {
    const [products, setProducts] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    
    const observer = useRef<IntersectionObserver | null>(null);

  
    useEffect(() => {
        if (!currentProduct || !currentProduct._id) return;

        setProducts([]); 
        setPage(1);      
        setHasMore(true);
    }, [currentProduct?._id]); 

 
    const fetchMoreProducts = useCallback(async () => {
        if (loading || !hasMore || !currentProduct?._id) return;

        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("id", currentProduct._id);
            if (currentProduct.title) params.append("title", currentProduct.title);
            if (currentProduct.category) {
                const cat = Array.isArray(currentProduct.category) ? currentProduct.category[0] : currentProduct.category;
                params.append("category", cat || "");
            }
            params.append("page", page.toString());

            const res = await fetch(`/api/products/related?${params.toString()}`);
            const data = await res.json();

            if (data.success) {
                setProducts(prev => {
                    const newItems = data.products.filter((n: any) => 
                        !prev.some((p: any) => p._id === n._id)
                    );
                    return [...prev, ...newItems];
                });
                
                if (data.products.length < 8) {
                    setHasMore(false);
                }
            } else {
                setHasMore(false);
            }
        } catch (error) {
            console.error("Error fetching more products");
        } finally {
            setLoading(false);
        }
    }, [page, currentProduct?._id, hasMore, loading]);

   
    useEffect(() => {
        fetchMoreProducts();
    }, [page, currentProduct?._id]);

    const lastProductElementRef = useCallback((node: HTMLDivElement) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });

        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    if (products.length === 0 && !loading) return null;

    return (
        <div className="mt-16 border-t border-slate-200 pt-10 pb-10">
         
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900  tracking-tight">Similar Products</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product: any, index: number) => {
                    if (products.length === index + 1) {
                        return (
                            <div ref={lastProductElementRef} key={product._id}>
                                <ProductCard product={product} />
                            </div>
                        );
                    } else {
                        return <ProductCard key={product._id} product={product} />;
                    }
                })}
            </div>

            {loading && (
                <div className="flex justify-center py-8 w-full">
                    <Loader2 className="animate-spin text-slate-400" size={40} />
                </div>
            )}
            
            {!hasMore && products.length > 0 && (
                <div className="text-center py-8 text-slate-400 text-sm">
                    You've reached the end! 🎉
                </div>
            )}
        </div>
    );
};

export default RelatedProducts;