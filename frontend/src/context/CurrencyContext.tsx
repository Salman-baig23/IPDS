"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

const FALLBACK_RATES: Record<string, number> = {
    USD: 1,      
    PKR: 280,
    INR: 83.5,
    EUR: 0.92,
    AED: 3.67,
    CNY: 7.23,
    TRY: 32.5
};

const SYMBOLS: Record<string, string> = {
    PKR: "Rs ",
    USD: "$",
    INR: "₹",
    AED: "AED ",
    EUR: "€",
    CNY: "¥",
    TRY: "₺"
};

interface CurrencyContextType {
    currency: string;
    setCurrency: (c: string) => void;
    convertPrice: (pkrPrice: number) => string;
    loading: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
   
    const [currency, setCurrencyState] = useState("PKR");
    const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedCurrency = localStorage.getItem("user_selected_currency");
        if (savedCurrency) setCurrencyState(savedCurrency);
    }, []);

    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === "user_selected_currency" && e.newValue) {
                setCurrencyState(e.newValue); 
            }
        };
        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    const setCurrency = (c: string) => {
        setCurrencyState(c);
        localStorage.setItem("user_selected_currency", c);
    };

    useEffect(() => {
        const fetchRates = async () => {
            const cachedData = localStorage.getItem("currency_rates");
            const cachedTime = localStorage.getItem("currency_time");
            const now = Date.now();

            if (cachedData && cachedTime && (now - parseInt(cachedTime) < 24 * 60 * 60 * 1000)) {
                setRates(JSON.parse(cachedData));
                setLoading(false);
                return;
            }

            try {
                // 🚀 Proxy API Route ko call kiya
                const res = await fetch('/api/currency'); 
                if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

                const data = await res.json(); 

                if (data.rates) {
                    const newRates = { ...FALLBACK_RATES, ...data.rates, USD: 1 };
                    setRates(newRates);
                    localStorage.setItem("currency_rates", JSON.stringify(newRates));
                    localStorage.setItem("currency_time", now.toString());
                }
            } catch (error) {
                console.warn("⚠️ Currency API Failed, using fallback rates.");
                setRates(FALLBACK_RATES);
            } finally {
                setLoading(false);
            }
        };

        fetchRates();
    }, []);

    const convertPrice = (pkrPrice: number) => {
        if (!pkrPrice) return "0";
        if (currency === "PKR") return `Rs ${pkrPrice.toLocaleString()}`;

        const pkrRate = rates["PKR"] || 280; 
        const targetRate = rates[currency] || 1; 

        const priceInUSD = pkrPrice / pkrRate;
        const finalPrice = priceInUSD * targetRate;

        const symbol = SYMBOLS[currency] || currency;
        return `${symbol}${finalPrice.toFixed(2)}`;
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, convertPrice, loading }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) throw new Error("useCurrency must be used within a CurrencyProvider");
    return context;
};