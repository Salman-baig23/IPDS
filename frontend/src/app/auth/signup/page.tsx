"use client";

import dynamic from 'next/dynamic';

const AuthContent = dynamic(() => import('@/components/AuthContent'), { 
    ssr: false,
    loading: () => <div className="min-h-screen bg-gray-100 flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Initializing Setup...</div>
});

export default function SignUpPage() {
    return (
        <main className="pt-20">
            <AuthContent initialMode="signup" />
        </main>
    );
}