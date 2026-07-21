// app/cart/page.tsx

import React from 'react';
import SearchArea from '@/components/SearchArea'; 
import CartPageContent from '@/components/CartPageContent'; 

export default function CartPage() {
    return (
      
        <div className="min-h-screen bg-gray-50 flex flex-col"> 
            
            <SearchArea /> 
            
          
            <main className="pt-20 grow"> 
             
                <CartPageContent />
            </main>
            
           
           
        </div>
    );
}