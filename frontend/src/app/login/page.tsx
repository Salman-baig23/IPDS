"use client";

import dynamic from 'next/dynamic';

const AuthContent = dynamic(() => import('@/components/AuthContent'), { 
    ssr: false,
    loading: () => (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
            <div className="text-blue-500 font-bold animate-pulse uppercase tracking-widest text-xs">
                Securing Connection...
            </div>
        </div>
    )
});

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-gray-100">
            <main className="pt-20">
                <AuthContent initialMode="login" />
            </main>
        </div>
    );
}