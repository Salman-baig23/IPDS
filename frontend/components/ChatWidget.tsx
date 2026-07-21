"use client";

import React, { useEffect, useState } from 'react'; 
import { usePathname } from 'next/navigation'; 
import { useSession, signIn } from 'next-auth/react'; 

import ChatBot from './ChatBot'; 
import { useChat } from '@/context/ChatContext'; 
import { useCart } from '@/context/CartContext'; 
import { MessageSquareText, X, Lock } from 'lucide-react'; 

const ChatWidget: React.FC = () => {
    const { data: session, status } = useSession();
    const { isChatOpen, openChat, closeChat } = useChat();
    const { setProductContext } = useChat(); 
    const pathname = usePathname();
    
    const { cartItems } = useCart(); 
    const [wishlistData, setWishlistData] = useState([]);
    const [viewedHistory, setViewedHistory] = useState([]);
    
   
    const [globalDeals, setGlobalDeals] = useState([]);

    const [showAuthPopup, setShowAuthPopup] = useState(false);

    
    useEffect(() => {
        // @ts-ignore
        const userId = session?.user?.id || session?.user?._id;
        if (userId && status === "authenticated") {
            const fetchUserData = async () => {
                try {
                    const wishRes = await fetch(`/api/user/wishlist?userId=${userId}`);
                    const wishJson = await wishRes.json();
                    if (wishJson.success) setWishlistData(wishJson.products);

                    const profRes = await fetch(`/api/user/profile?userId=${userId}`);
                    const profJson = await profRes.json();
                    if (profJson.success) setViewedHistory(profJson.user.viewedProducts);

                   
                    const dealsRes = await fetch('/api/products/deals');
                    const dealsJson = await dealsRes.json();
                    if (dealsJson.success) setGlobalDeals(dealsJson.products.slice(0, 10));

                } catch (e) { 
                    console.error("Chat Context Error", e); 
                }
            };
            fetchUserData();
        }
    }, [session, status]);

   
    useEffect(() => {
        const globalAIContext = {
            currentPage: pathname,
            cart: cartItems.map(item => ({ 
                name: item.name, 
                price: item.price, 
                source: item.source 
            })),
            wishlist: wishlistData.map((item: any) => ({
                title: item.title,
                price: item.price,
                source: item.source
            })),
            history: viewedHistory.map((item: any) => ({
                title: item.title,
                price: item.price,
                viewedAt: item.viewedAt
            })),
           
            globalPriceDrops: globalDeals.map((item: any) => ({
                title: item.title,
                currentPrice: item.price,
                originalPrice: item.originalPrice,
                discount: Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100) + "% OFF"
            }))
        };

       
        if (pathname === '/deals') {
            setProductContext({ title: "Deals Page", price: "N/A", ...globalAIContext });
        } else if (pathname === '/recommendations') {
            setProductContext({ title: "AI Recommendations Page", price: "N/A", ...globalAIContext });
        } else if (pathname === '/') {
            setProductContext({ title: "Home Page", price: "N/A", ...globalAIContext });
        } else {
            setProductContext({ title: `Browsing: ${pathname}`, price: "N/A", ...globalAIContext });
        }
        
    }, [pathname, setProductContext, cartItems, wishlistData, viewedHistory, globalDeals]); 

    const handleChatClick = () => {
        if (status === "authenticated") {
            openChat();
        } else {
            setShowAuthPopup(true);
        }
    };

    return (
        <>
            {!isChatOpen && (
                <button
                    onClick={handleChatClick} 
                    className="fixed bottom-6 right-6 bg-slate-900 hover:bg-blue-600 text-white p-4 rounded-full shadow-2xl z-50 transition-all duration-300 hover:scale-110 group active:scale-95 border-2 border-white/10"
                    aria-label="Open AI Chat"
                >
                    <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                    </span>
                    <MessageSquareText size={24} className="group-hover:rotate-12 transition-transform" />
                </button>
            )}

            {isChatOpen && status === "authenticated" && <ChatBot onClose={closeChat} />}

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
        </>
    );
};

export default ChatWidget;