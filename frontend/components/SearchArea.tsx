"use client";

import React, { useState, useEffect } from 'react'; 
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar'; 
import { ALL_CATEGORIES } from '@/data/categories';
import { useSession } from "next-auth/react";

const SearchArea: React.FC = () => {
    const router = useRouter(); 
    const { data: session } = useSession(); 
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [history, setHistory] = useState<string[]>([]);

  
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem("recentSearches") || "[]");
        setHistory(saved);
    }, []);

    
    const handleInputChange = async (query: string) => {
        if (query.trim().length > 0) {
            try {
                const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                setSuggestions(data.suggestions || []);
            } catch (err) { console.error(err); }
        } else {
            setSuggestions([]);
        }
    };

    
    const navigateToSearchResults = (query: string) => {
      const trimmed = query.trim();
      if (trimmed) {
        
          const newHistory = [trimmed, ...history.filter(h => h !== trimmed)].slice(0, 10);
          setHistory(newHistory);
          localStorage.setItem("recentSearches", JSON.stringify(newHistory));

          // @ts-ignore
          const userId = session?.user?.id || session?.user?._id || "guest";
          const searchUrl = `/search?q=${encodeURIComponent(trimmed)}&userId=${userId}`;
          router.push(searchUrl);
      }
    };

    const clearHistory = () => {
        console.log("Clearing History..."); 
        setHistory([]);
        localStorage.removeItem("recentSearches");
    };
    
    return (
        <Navbar 
            onSearch={navigateToSearchResults} 
            allCategories={ALL_CATEGORIES}
            suggestions={suggestions}
            history={history}
            onInputChange={handleInputChange}
            onClearHistory={clearHistory}
        />
    );
};

export default SearchArea;