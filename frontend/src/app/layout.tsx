import type { Metadata } from "next";

import "./globals.css";
import 'bootstrap-icons/font/bootstrap-icons.css';


import { Toaster } from 'react-hot-toast';

import AuthProvider from "@/components/AuthProvider";
import { CurrencyProvider } from '@/context/CurrencyContext';
import { CartProvider } from '@/context/CartContext';
import { ChatProvider } from '@/context/ChatContext';
import ChatWidget from '@/components/ChatWidget';
import SearchArea from "@/components/SearchArea"; 
import Footer from "@/components/Footer"; 

if (typeof window !== "undefined" && process.env.NODE_ENV === "production") {
    console.log = () => {};
    console.info = () => {};
    console.warn = () => {};

}



export const metadata: Metadata = {
  title: "IPDS - Intelligent Product Discovery",
  description: "AI-driven price comparison and personalized recommendation system.",
  icons: {
    icon: "/favicon.ico", 
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
    
      <body className="antialiased font-sans">
        
       
        <Toaster position="bottom-right" reverseOrder={false} />

        <AuthProvider>
            <CurrencyProvider>
                <CartProvider>
                  <ChatProvider>
                    
                 
                    <SearchArea /> 

                    <main className="min-h-screen">
                        {children}
                    </main>

                    <Footer />
                    <ChatWidget />
                  
                  </ChatProvider>
                </CartProvider>
            </CurrencyProvider>
        </AuthProvider>

      </body>
    </html>
  );
}