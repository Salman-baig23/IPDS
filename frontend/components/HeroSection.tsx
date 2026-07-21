"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useChat } from '@/context/ChatContext'; 

import { Sparkles, Flame, TrendingUp, Activity, ArrowRight, ShieldCheck, Zap, ChevronLeft, ChevronRight, Pause, Play, Lock, X } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

import { useSession, signIn } from 'next-auth/react'; 

const HeroSection: React.FC = () => {
   
    const { data: session, status } = useSession();

    const { openChat } = useChat();
    const { convertPrice } = useCurrency();
    
   
    const [deals, setDeals] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    
   
    const [showAuthPopup, setShowAuthPopup] = useState(false);

   
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);

        const fetchHeroData = async () => {
            try {
                const res = await fetch('/api/products/deals');
                const data = await res.json();
                if (data.success && data.products.length > 0) {
                    setDeals(data.products.slice(0, 10)); 
                }
            } catch (error) {
                console.error("Hero data fetch error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHeroData();
    }, []);

    
    useEffect(() => {
        if (!isMounted || deals.length === 0 || isPaused) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % deals.length);
        }, 5000); 

        return () => clearInterval(interval);
    }, [isMounted, deals, isPaused]);

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % deals.length);
    };

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + deals.length) % deals.length);
    };

    const handleAskAI = () => {
        if (status === "authenticated") {
            openChat();
        } else {
            setShowAuthPopup(true);
        }
    };


    if (!isMounted) return null;

    const featuredDeal = deals[currentIndex];

    return (
        <div className="relative bg-[#020617] text-white overflow-hidden min-h-[95vh] flex flex-col justify-center border-b border-white/5">
            
            
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] delay-1000"></div>
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-size:4rem_4rem mask-[adial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20"></div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
                    
                    
                    <div className="lg:w-[55%] text-center lg:text-left space-y-8">
                        
                        {deals.length > 0 && (
                            <Link href="/price-alerts" className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-red-500/30 bg-red-500/10 backdrop-blur-xl mb-4 hover:bg-red-500/20 transition-all cursor-pointer group shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                <span className="text-xs font-black uppercase tracking-[0.2em] text-red-200">
                                    {deals.length} Hot Price Drops Live
                                </span>
                                <ArrowRight size={14} className="text-red-300 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        )}

                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tighter mb-6 uppercase">
                            SHOP <br/>
                            <span className="text-transparent bg-clip-text bg-gradie-to-r from-blue-400 via-cyan-300 to-emerald-300">
                                SMARTER.
                            </span>
                        </h1>
                        
                        <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                            IPDS AI monitors <span className="text-white border-b border-blue-500/50">Daraz, eBay & FlipKart </span> in real-time to capture every price drop instantly.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start pt-4">
                            <Link 
                                href="/price-alerts" 
                                className="px-10 py-5 bg-white text-slate-950 font-black rounded-2xl hover:bg-blue-400 transition-all shadow-xl flex items-center justify-center gap-3 group active:scale-95"
                            >
                                <Flame size={20} className="fill-current text-red-500" /> 
                                BROWSE DEALS
                            </Link>
                            
                          
                            <button 
                                onClick={handleAskAI} 
                                className="px-10 py-5 bg-slate-900/50 backdrop-blur-md border border-white/10 text-white font-black rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 group active:scale-95"
                            >
                                <Sparkles size={20} className="group-hover:text-yellow-400 transition-colors" /> 
                                ASK IPDS AGENT
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-8 justify-center lg:justify-start pt-10 border-t border-white/5 opacity-40">
                            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest"><ShieldCheck size={16}/> Secured</div>
                            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest"><Activity size={16}/> Live Scans</div>
                            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest"><Zap size={16}/> Instant</div>
                        </div>
                    </div>

                    <div className="lg:w-[45%] flex justify-center relative">
                        <div 
                            className="relative w-full max-w-[400px] bg-slate-900/40 border border-white/10 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl p-8 transform rotate-1 hover:rotate-0 transition-all duration-700 group ring-1 ring-white/10"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                           
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex gap-1.5">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse delay-75"></div>
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse delay-150"></div>
                                </div>
                                <div className="flex items-center gap-3">
                                   
                                    <div className="flex gap-1">
                                        {deals.map((_, idx) => (
                                            <div key={idx} className={`w-1 h-1 rounded-full transition-all ${idx === currentIndex ? 'bg-blue-500 w-3' : 'bg-slate-700'}`} />
                                        ))}
                                    </div>
                                    <div className="text-[10px] font-mono text-blue-400 flex items-center gap-2 uppercase tracking-tighter">
                                        {isPaused ? <Pause size={10} /> : <Activity size={10} className="animate-spin" />} Live_Feed
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                               
                                <div className="h-48 bg-slate-800/50 rounded-4xl flex items-center justify-center relative overflow-hidden border border-white/5">
                                    {featuredDeal ? (
                                        <div key={featuredDeal._id} className="w-full h-full flex items-center justify-center animate-in fade-in zoom-in duration-500">
                                            <img src={featuredDeal.image} alt="Deal" className="max-h-32 max-w-[80%] object-contain mix-blend-screen opacity-90 group-hover:opacity-100 transition-all hover:scale-110" />
                                            <div className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-lg z-10 shadow-lg">
                                                -{Math.round(((featuredDeal.originalPrice - featuredDeal.price)/featuredDeal.originalPrice)*100)}%
                                            </div>
                                            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider">
                                                {featuredDeal.source}
                                            </div>
                                        </div>
                                    ) : (
                                        <Zap size={60} className="text-slate-700 animate-pulse" />
                                    )}
                                    <div className="absolute inset-0 bg-linearfrom-transparent via-blue-500/5 to-transparent h-full w-full scanner-line pointer-events-none"></div>
                                </div>

                                
                                <div className="space-y-4">
                                    {/* Progress Bar */}
                                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div 
                                            key={currentIndex} 
                                            className={`bg-blue-500 h-full ${!isPaused ? 'animate-[progress_5s_linear]' : 'w-full'}`} 
                                        ></div>
                                    </div>

                                    
                                    <div className="flex justify-between items-start min-h-[50px]">
                                        <div className="max-w-[70%]">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest line-clamp-1">
                                                {featuredDeal ? featuredDeal.title : 'Scanning...'}
                                            </span>
                                            {featuredDeal && (
                                                <div className="flex items-baseline gap-2 mt-1">
                                                    <span className="text-lg font-black text-white">{convertPrice(featuredDeal.price)}</span>
                                                    <span className="text-xs text-slate-500 line-through decoration-red-500">{convertPrice(featuredDeal.originalPrice)}</span>
                                                </div>
                                            )}
                                        </div>
                                        
                                        
                                        <div className="flex gap-1">
                                            <button onClick={handlePrev} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all">
                                                <ChevronLeft size={16} />
                                            </button>
                                            <button onClick={handleNext} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all">
                                                <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <Link 
                                        href={featuredDeal ? `/product/details?id=${featuredDeal._id}` : '/price-alerts'} 
                                        className="block w-full py-4 bg-linearfrom-blue-600 to-indigo-600 text-white text-center font-black rounded-2xl transition-all shadow-lg hover:shadow-blue-500/20 active:scale-95 hover:brightness-110"
                                    >
                                        {featuredDeal ? 'CLAIM THIS DEAL' : 'SCANNING DEALS...'}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

           
            
            {showAuthPopup && (
                <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-6 text-center relative">
                          
                            <button 
                                onClick={() => setShowAuthPopup(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                           
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
                                <Lock size={28} className="text-blue-600" />
                            </div>
                            
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Sign In Required</h3>
                            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                                Please sign in to your account to unlock the IPDS AI Shopping Assistant.
                            </p>
                            
                           
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={() => signIn()} 
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all active:scale-95 shadow-md shadow-blue-200"
                                >
                                    Sign In Now
                                </button>
                                <button 
                                    onClick={() => setShowAuthPopup(false)}
                                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium py-3 rounded-xl transition-all active:scale-95 border border-slate-200"
                                >
                                    Maybe Later
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes scan {
                    0% { top: -100%; }
                    100% { top: 100%; }
                }
                .scanner-line {
                    animation: scan 3s linear infinite;
                }
                @keyframes progress {
                    0% { width: 0%; }
                    100% { width: 100%; }
                }
            `}</style>
        </div>
    );
};

export default HeroSection;