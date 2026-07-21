// src/app/faqs/page.tsx

import React from 'react';
import SearchArea from '@/components/SearchArea'; 
import FaqContent from '@/components/FaqContent'; 

export default function FaqsPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            
            
            <SearchArea /> 
            
        
            <main > 
                <FaqContent />
            </main>
            
            
        </div>
    );
}