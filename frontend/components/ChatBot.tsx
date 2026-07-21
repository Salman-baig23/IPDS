"use client";

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2, Bot, SmilePlus } from 'lucide-react'; 
import { useChat } from '@/context/ChatContext'; 

interface ChatBotProps {
    onClose: () => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ onClose }) => {
    const { productContext } = useChat(); 
    
    const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string, time?: string, reaction?: string }[]>([
        { 
            role: 'bot', 
            text: "Hi! 👋 I'm your IPDS assistant. I can see the product you're viewing. Ask me anything!",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    
    const [activeReactionIndex, setActiveReactionIndex] = useState<number | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null); 

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleReact = (index: number, emoji: string) => {
        setMessages(prev => prev.map((msg, i) => {
            if (i === index) {
                return { ...msg, reaction: msg.reaction === emoji ? undefined : emoji };
            }
            return msg;
        }));
        setActiveReactionIndex(null); 
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        setMessages(prev => [...prev, { role: 'user', text: userMsg, time: currentTime }]);
        setInput("");
        
       
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userMessage: userMsg,
                    history: messages.map(m => ({ role: m.role, text: m.text })), 
                    productContext: productContext 
                })
            });
            
            const data = await res.json();

            if (data.success) {
                const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                setMessages(prev => [...prev, { role: 'bot', text: data.reply, time: botTime }]);
            } else {
                throw new Error("API Error");
            }
        } catch (error) {
            const errTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setMessages(prev => [...prev, { role: 'bot', text: "I'm having trouble connecting to my brain. Please try again! 😅", time: errTime }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50 flex flex-col items-end animate-in slide-in-from-bottom-5 duration-300">
            <div className="bg-white w-[calc(100vw-2rem)] sm:w-[350px] h-[75vh] max-h-[600px] sm:h-[500px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                
                
                <div className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-full">
                            <Bot size={20} className="text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">IPDS AI Assistant</h3>
                            <p className="text-[10px] text-slate-300 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> 
                                
                                {productContext && productContext.price !== "N/A" 
                                    ? `Analyzing ${productContext.title.substring(0, 15)}...` 
                                    : 'Online'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 p-4 overflow-x-hidden overflow-y-auto bg-slate-50 space-y-5" onClick={() => setActiveReactionIndex(null)}>
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group w-full`}>
                            
                            <div className="relative flex flex-col max-w-[85%]">
                                
                                <div className={`absolute top-2 ${msg.role === 'user' ? '-left-10' : '-right-10'} opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-20 flex items-center`}>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setActiveReactionIndex(activeReactionIndex === i ? null : i); }}
                                        className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-slate-200 rounded-full transition-all"
                                    >
                                        <SmilePlus size={16} />
                                    </button>

                                    {activeReactionIndex === i && (
                                        <div className={`absolute bottom-full mb-1 ${msg.role === 'user' ? 'left-0' : 'right-0'} bg-white border border-slate-200 shadow-xl rounded-full px-2 py-1.5 flex gap-1 animate-in zoom-in-95 z-50`}>
                                            {['👍', '❤️', '😂', '👎'].map(emoji => (
                                                <button 
                                                    key={emoji} 
                                                    onClick={(e) => { e.stopPropagation(); handleReact(i, emoji); }}
                                                    className="hover:bg-slate-100 w-8 h-8 flex items-center justify-center rounded-full text-lg transition-transform hover:scale-125"
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm relative whitespace-pre-wrap wrap-break-words ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                                }`}>
                                    {msg.text}
                                    
                                    {msg.reaction && (
                                        <div 
                                            onClick={(e) => { e.stopPropagation(); handleReact(i, msg.reaction!); }}
                                            className={`absolute -bottom-3 ${msg.role === 'user' ? 'left-4' : 'right-4'} bg-white shadow-md border border-slate-200 text-[10px] px-2 py-0.5 rounded-full z-10 animate-in bounce-in cursor-pointer hover:scale-110 hover:bg-slate-100 transition-all`}
                                            title="Click to remove reaction"
                                        >
                                            {msg.reaction}
                                        </div>
                                    )}
                                </div>
                                
                                {msg.time && (
                                    <span className={`text-[10px] text-slate-400 font-medium mt-1 ${msg.role === 'user' ? 'text-right mr-1' : 'text-left ml-1'} ${msg.reaction ? 'pt-3' : ''}`}>
                                        {msg.time}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-slate-200 shadow-sm flex items-center gap-2">
                                <Loader2 size={14} className="animate-spin text-blue-600" />
                                <span className="text-xs text-slate-400 font-medium">Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="p-3 bg-white border-t border-slate-100 flex items-end gap-2">
                   
                    <textarea 
                        ref={textareaRef}
                        rows={1}
                        className="flex-1 bg-slate-100 border border-transparent focus:bg-white focus:border-blue-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all resize-none leading-relaxed [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                        style={{ minHeight: '44px', maxHeight: '120px' }}
                        placeholder={productContext && productContext.price !== "N/A" ? "Ask about this product..." : "Ask me anything..."}
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value);
                          
                            e.target.style.height = 'auto';
                            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    />
                    <button 
                        onClick={handleSend}
                        disabled={loading || !input.trim()}
                        className="w-10 h-10 mb-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shrink-0 flex items-center justify-center disabled:opacity-50 transition-all shadow-lg active:scale-90"
                    >
                        <Send size={16} className="ml-0.5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatBot;