import React from 'react';
import SearchArea from '@/components/SearchArea'; 
import AboutContent from '@/components/AboutContent'; 

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            
            <SearchArea />
            
            <main className="pt-20 grow"> 
                <AboutContent />
            </main>
            
        </div>
    );
}