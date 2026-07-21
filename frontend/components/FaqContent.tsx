"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';


const FAQ_DATA = [
    
    { id: 1, question: "What makes IPDS different from other comparison sites?", answer: "Unlike standard price comparison tools, IPDS uses AI to analyze your personal preferences and browsing habits. We don't just show you the cheapest price; we show you the product that best fits your needs based on sentiment analysis of thousands of reviews." },
    { id: 2, question: "How often are prices updated?", answer: "Prices are updated in real-time. Our system continuously monitors Amazon, eBay, and Daraz APIs to ensure that the price you see on our dashboard is the price you pay at checkout." },
    { id: 3, question: "Is my data secure with IPDS?", answer: "Absolutely. We prioritize user privacy. Your search history and preferences are used solely to improve your recommendations and are stored securely using industry-standard encryption." },
    { id: 4, question: "Can I set alerts for specific products?", answer: "Yes! Simply navigate to any product page and click the 'Track Price' button. You can set a target price, and we'll notify you via email or push notification as soon as it drops." },
    { id: 5, question: "Do you support international shipping?", answer: "IPDS aggregates products from global vendors. Shipping availability depends on the specific seller (e.g., Amazon Global Store). We recommend checking the shipping details on the vendor's page before purchasing." }
];

const FaqContent: React.FC = () => {
   
    const [isMounted, setIsMounted] = useState(false);
    const [openId, setOpenId] = useState<number | null>(1); 

    useEffect(() => {
        setIsMounted(true); 
    }, []);

    const toggleFaq = (id: number) => {
        setOpenId(openId === id ? null : id);
    };

    if (!isMounted) {
        return null; 
    }

    return (
        <div className="max-w-5xl mx-auto px-4 mt-5 pt-5 pb-20">
            
          
            <div className="bg-slate-900 p-12 rounded-[2.5rem] shadow-2xl mb-16 text-center border border-slate-800 relative overflow-hidden group">
                
               
                <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>
                
               
                <i className="bi bi-question-circle-fill absolute top-10 left-10 text-6xl text-white/5 rotate-12 animate-bounce-slow"></i>
                <i className="bi bi-chat-quote-fill absolute bottom-10 right-10 text-6xl text-white/5 -rotate-12 animate-bounce-slow delay-500"></i>

                <div className="relative z-10">
                    <span className="text-blue-400 font-bold tracking-widest uppercase text-xs mb-2 block">Support Center</span>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
                        Frequently Asked <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-indigo-400">Questions</span>
                    </h1>
                    <p className="text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
                        Everything you need to know about the product and billing. Can’t find the answer you’re looking for? Please chat to our friendly team.
                    </p>
                </div>
            </div>

           
            <div className="space-y-4">
                {FAQ_DATA.map((faq) => (
                    <div 
                        key={faq.id} 
                        className={`group rounded-2xl border transition-all duration-300 overflow-hidden ${
                            openId === faq.id 
                                ? 'bg-white border-blue-500 shadow-lg ring-4 ring-blue-50' 
                                : 'bg-white border-gray-200 hover:border-blue-200 hover:shadow-md'
                        }`}
                    >
                        <button 
                            onClick={() => toggleFaq(faq.id)}
                            className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                        >
                            <div className="flex items-center gap-4">
                               
                                <span className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold transition-colors ${
                                    openId === faq.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600'
                                }`}>
                                    {faq.id}
                                </span>
                                <span className={`text-lg font-bold transition-colors ${
                                    openId === faq.id ? 'text-blue-900' : 'text-gray-700 group-hover:text-blue-800'
                                }`}>
                                    {faq.question}
                                </span>
                            </div>
                            
                           
                            <span className={`shrink-0 ml-4 transition-transform duration-300 ${openId === faq.id ? 'rotate-180 text-blue-600' : 'text-gray-400'}`}>
                                <i className="bi bi-chevron-down text-xl"></i>
                            </span>
                        </button>

                        
                        <div 
                            className={`transition-all duration-300 ease-in-out ${
                                openId === faq.id ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                            }`}
                        >
                            <div className="p-6 pt-0 pl-18 text-slate-600 leading-relaxed text-base">
                                {faq.answer}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

           
            <div className="mt-20 bg-linear-to-r from-slate-900 to-slate-800 rounded-3xl p-10 text-center shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-white mb-3">Still have questions?</h3>
                    <p className="text-slate-400 mb-8 max-w-xl mx-auto">
                        Can't find the answer you're looking for? Please chat to our friendly team.
                    </p>
                    <Link 
                        href="/contact" 
                        className="inline-flex items-center justify-center px-8 py-3 text-base font-bold text-slate-900 bg-white rounded-full hover:bg-blue-50 transition duration-300 shadow-lg hover:shadow-white/20 transform hover:-translate-y-1"
                    >
                        Contact Support
                    </Link>
                </div>
                
               
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
            </div>
            
           
            <style jsx>{`
                .animate-bounce-slow {
                    animation: bounce 3s infinite;
                }
                @keyframes bounce {
                    0%, 100% { transform: translateY(-10%); }
                    50% { transform: translateY(10%); }
                }
            `}</style>
        </div>
    );
};

export default FaqContent;