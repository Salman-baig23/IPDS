import React from 'react';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db';
import Product from '@/models/Product';

export default async function MixedCategoryPage({ params }: { params: { pageName: string } }) {
    await connectDB();

   
    const allItems = await Product.find({ category: params.pageName }).lean();

  
    const darazBucket = allItems.filter((item: any) => item.source === "Daraz");
    const ebayBucket = allItems.filter((item: any) => item.source === "eBay");
    const flipkartBucket = allItems.filter((item: any) => item.source === "Flipkart");

  
    const mixedData = [];
    const maxLength = Math.max(darazBucket.length, ebayBucket.length, flipkartBucket.length);

  
    for (let i = 0; i < maxLength; i++) {
        if (darazBucket[i]) mixedData.push(darazBucket[i]);
        if (ebayBucket[i]) mixedData.push(ebayBucket[i]);
        if (flipkartBucket[i]) mixedData.push(flipkartBucket[i]);
    }

    return (
        <div className="p-8 bg-white min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Page Title */}
                <div className="mb-10 border-l-8 border-blue-600 pl-4">
                    <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900">
                        {params.pageName.replace("-", " ")}
                    </h1>
                    <p className="text-slate-500 font-medium">Mixed results from Daraz, eBay & Flipkart</p>
                </div>

                {/* Mixed Grid */}
                {mixedData.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 font-bold text-xl">Koi data nahi mila. Admin Panel se scrape karein!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {mixedData.map((product: any) => (
                            <ProductCard key={product._id.toString()} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}