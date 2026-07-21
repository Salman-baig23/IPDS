import { Suspense } from 'react'; // 🚀 Suspense import kiya
import SearchPageContent from '@/components/SearchPageContent';
import SearchArea from '@/components/SearchArea'; 

export interface VendorPrice { vendor: string; price: number; link: string; }
export interface ProductData { 
    id: string; name: string; description: string; imageUrl: string; 
    avgRating: number; prices: VendorPrice[]; 
}


export const dynamic = 'force-dynamic';

export default function SearchPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            
            <SearchArea /> 
            
            <main className="pt-20"> 
               
                <Suspense fallback={
                    <div className="flex justify-center items-center h-40">
                        <div className="animate-pulse text-slate-500 font-bold">Loading results...</div>
                    </div>
                }>
                    <SearchPageContent />
                </Suspense>
            </main>
            
        </div>
    );
}