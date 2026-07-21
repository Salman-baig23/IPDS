"use client"; 

import React from 'react';
import SearchArea from '@/components/SearchArea'; 
import HeroSection from '@/components/HeroSection'; 
import InsightSection from '@/components/InsightSection';
import Footer from '@/components/Footer';

export default function HomePage() {
    return (
        <div className="bg-gray-50 min-h-screen">
            {/* 1. Search Bar Area */}
            <SearchArea /> 
            
            <main> 
              
                <HeroSection />
                
              
                <InsightSection /> 
            </main>

         
        </div>
    );
}