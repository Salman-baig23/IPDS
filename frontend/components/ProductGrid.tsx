"use client";
import React from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard'; 

interface ProductGridProps {
    title: string;
    products: any[];
    variant?: string;
}

const ProductGrid: React.FC<ProductGridProps> = ({ title, products, variant }) => {
    
    if (!products || products.length === 0) return null;

    return (
        <section className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h2>
                    <div className="h-1 w-12 bg-blue-600 mt-2 rounded-full"></div>
                </div>
                
              
                <Link 
                    href={`/${title.toLowerCase().replace(/\s+/g, '-')}`} 
                    className="text-blue-600 font-semibold text-sm hover:underline"
                >
                    View All Items →
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                
                    <ProductCard key={product._id} product={product} />
                ))}
            </div>
        </section>
    );
};

export default ProductGrid;