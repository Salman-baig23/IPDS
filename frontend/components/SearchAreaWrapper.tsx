"use client"; // 🚀 Ye "use client" ab ssr:false ko allow karega

import dynamic from 'next/dynamic';
import React from 'react';

// Ye file Next.js ko bypass karegi
const SearchArea = dynamic(() => import('@/components/SearchArea'), { 
    ssr: false,
    loading: () => <div className="h-16 bg-slate-900 w-full animate-pulse" />
});

export default function SearchAreaWrapper() {
    return <SearchArea />;
}