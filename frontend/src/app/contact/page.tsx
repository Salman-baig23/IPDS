// app/contact/page.tsx

import React from 'react';
import SearchArea from '@/components/SearchArea'; 
import ContactusContent from '@/components/ContactusContent'; 
import Footer from '@/components/Footer';

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            
           
            <SearchArea /> 
            
            <main className="pt-20 grow"> 
                <ContactusContent />
            </main>
            
         
        </div>
    );
}