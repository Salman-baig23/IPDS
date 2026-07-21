// app/price-alerts/page.tsx

import React from 'react';
import SearchArea from '@/components/SearchArea';
import PriceAlertsContent from '@/components/PriceAlertsContent';
import Footer from '@/components/Footer';
export default function PriceAlertsPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            
          
            <SearchArea /> 
            
            <main className="pt-20"> 
             
                <PriceAlertsContent />
            </main>
      
        </div>
    );
}