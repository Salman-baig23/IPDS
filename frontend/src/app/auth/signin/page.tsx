"use client";

import dynamic from 'next/dynamic';


const AuthContent = dynamic(() => import('@/components/AuthContent'), { 
    ssr: false,
    loading: () => <div className="min-h-screen bg-slate-900 flex items-center justify-center text-blue-500 font-bold animate-pulse">Initializing...</div>
});

export default function SignInPage() {
    return (
        <main className="pt-20">
            <AuthContent initialMode="login" />
        </main>
    );
}