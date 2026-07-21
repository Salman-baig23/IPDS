"use client";
import React, { createContext, useContext, useState } from 'react';


interface ProductData {
    title: string;
    price: string | number;
 
    currentPage?: string;
    cart?: any[];
    wishlist?: any[];
    history?: any[];
    displayedProducts?: any[];
    pageTitle?: string;
    currentPageType?: string;
    totalItemsOnScreen?: number;
   
    [key: string]: any; 
}

interface ChatContextType {
    isChatOpen: boolean;
    openChat: () => void;
    closeChat: () => void;
    productContext: ProductData | null; 
    setProductContext: (data: ProductData | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [productContext, setProductContext] = useState<ProductData | null>(null);

    const openChat = () => setIsChatOpen(true);
    const closeChat = () => setIsChatOpen(false);

    return (
        <ChatContext.Provider value={{ 
            isChatOpen, 
            openChat, 
            closeChat, 
            productContext,   
            setProductContext  
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) throw new Error("useChat must be used within ChatProvider");
    return context;
};