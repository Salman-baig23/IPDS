"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Globe, Zap, Users, ArrowRight, Mail, CheckCircle, TrendingUp } from 'lucide-react';

export default function AboutUsPage() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    
    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        
        setIsSubmitting(true);
       
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
            setEmail('');
          
            setTimeout(() => setIsSuccess(false), 3000);
        }, 1500);
    };

    const stats = [
        { label: "Active Users", value: "10K+", icon: <Users className="text-blue-500 w-6 h-6" /> },
        { label: "Partner Stores", value: "50+", icon: <Globe className="text-indigo-500 w-6 h-6" /> },
        { label: "Secure Transactions", value: "100%", icon: <ShieldCheck className="text-green-500 w-6 h-6" /> },
        { label: "Daily Updates", value: "24/7", icon: <Zap className="text-yellow-500 w-6 h-6" /> },
    ];

    return (
        <div className="min-h-screen bg-gray-50 font-sans pt-24 pb-20">
          
            <div className="max-w-7xl mx-auto px-4 text-center mb-20 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
                
                <span className="text-blue-600 font-black uppercase tracking-[0.3em] text-xs bg-blue-100/50 px-4 py-1.5 rounded-full inline-block mb-6 border border-blue-200">
                    Discover IPDS
                </span>
                <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight mb-6">
                    Redefining Your <br />
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600">
                        Shopping Experience
                    </span>
                </h1>
                <p className="max-w-2xl mx-auto text-lg text-slate-500 font-medium leading-relaxed">
                    IPDS is your ultimate product aggregator. We connect you with the best vendors globally, ensuring you get top-tier products with transparent pricing, all in one unified platform.
                </p>
            </div>

        
            <div className="max-w-6xl mx-auto px-4 mb-24">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {stats.map((stat, index) => (
                        <div key={index} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center hover:shadow-md transition-shadow group">
                            <div className="inline-flex p-4 bg-slate-50 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                                {stat.icon}
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-1">{stat.value}</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

          
            <div className="bg-slate-900 py-24 relative overflow-hidden">
                <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
                
                <div className="max-w-7xl mx-auto px-4 flex flex-col lg:flex-row items-center gap-16 relative z-10">
                    <div className="lg:w-1/2 space-y-8">
                        <div className="inline-flex p-3 bg-white/10 rounded-2xl border border-white/10">
                            <TrendingUp className="text-blue-400 w-8 h-8" />
                        </div>
                        <h2 className="text-4xl font-black text-white tracking-tight">Our Mission is Simple.</h2>
                        <p className="text-slate-400 text-lg leading-relaxed">
                            We believe shopping should be seamless. Instead of jumping between dozens of tabs and stores, IPDS brings the marketplace to you. We verify vendors, secure your data, and provide a frictionless checkout redirection system.
                        </p>
                        <ul className="space-y-4">
                            {[
                                "Centralized Cart Management",
                                "Verified Global Vendors",
                                "Real-time Price Syncing",
                                "Bank-grade Security Protocols"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-slate-300 font-medium">
                                    <CheckCircle className="text-blue-500 w-5 h-5" /> {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                
                    <div className="lg:w-1/2 w-full">
                        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[100px] -z-10"></div>
                            
                            <h3 className="text-2xl font-black text-slate-900 mb-2">Stay in the Loop</h3>
                            <p className="text-slate-500 text-sm mb-8">Join our newsletter to get updates on new vendors, exclusive deals, and platform features.</p>
                            
                            <form onSubmit={handleSubscribe} className="space-y-4">
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input 
                                        type="email" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email address" 
                                        className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-medium focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                        required
                                        disabled={isSubmitting || isSuccess}
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting || isSuccess}
                                    className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 ${
                                        isSuccess 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <span className="animate-pulse">Subscribing...</span>
                                    ) : isSuccess ? (
                                        <>Subscribed Successfully <CheckCircle size={18} /></>
                                    ) : (
                                        <>Join the Community <ArrowRight size={18} /></>
                                    )}
                                </button>
                            </form>
                            
                            <div className="mt-6 text-center">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                    No spam. Unsubscribe anytime.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom CTA */}
            <div className="max-w-4xl mx-auto px-4 mt-24 text-center">
                <h2 className="text-3xl font-black text-slate-900 mb-6">Ready to start exploring?</h2>
                <Link href="/" className="inline-flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-white font-black py-4 px-8 rounded-full transition-all active:scale-95 shadow-xl">
                    Go to Marketplace <ArrowRight size={20} />
                </Link>
            </div>
        </div>
    );
}