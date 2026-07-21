
"use client";

import React, { useState, useEffect } from 'react';

const CATEGORIES = ['Electronics', 'Fashion', 'Home Goods', 'Storage', 'Accessories', 'Software'];

export interface FilterState {
    category: string;
    minPrice: number | undefined;
    maxPrice: number | undefined;
    rating: number | null;
}

interface FilterSidebarProps {
    onFilterChange: (filters: FilterState) => void;
    initialFilters: FilterState;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ onFilterChange, initialFilters }) => {
    const [filters, setFilters] = useState<FilterState>({ ...initialFilters, rating: null });
    const [minPriceInput, setMinPriceInput] = useState('');
    const [maxPriceInput, setMaxPriceInput] = useState('');
    const [isMobileOpen, setIsMobileOpen] = useState(false); 

    useEffect(() => {
        setFilters({ ...initialFilters, rating: null });
        setMinPriceInput(initialFilters.minPrice ? String(initialFilters.minPrice) : '');
        setMaxPriceInput(initialFilters.maxPrice ? String(initialFilters.maxPrice) : '');
    }, [initialFilters.category, initialFilters.minPrice, initialFilters.maxPrice]);

    const handlePriceApply = (e: React.FormEvent) => {
        e.preventDefault();
        const minVal = minPriceInput ? Number(minPriceInput) : undefined;
        const maxVal = maxPriceInput ? Number(maxPriceInput) : undefined;
        
        const newFilters = { ...filters, minPrice: minVal, maxPrice: maxVal };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const updateFilter = (key: keyof FilterState, value: any) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) setIsMobileOpen(false);
    };

    return (
        <div className="lg:sticky lg:top-24 h-full">
            
          
            <button 
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden w-full bg-slate-900 text-white p-3 rounded-lg font-bold mb-6 flex items-center justify-center space-x-2 shadow-md active:scale-95 transition"
            >
                <i className="bi bi-sliders2"></i>
                <span>Filters & Sort</span>
            </button>
            
           
            <div 
                className={`fixed inset-y-0 left-0 w-80 bg-white shadow-2xl transform transition-transform duration-300 z-50 lg:relative lg:transform-none lg:w-full lg:shadow-none lg:bg-transparent overflow-y-auto lg:overflow-visible ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="p-6 lg:p-0 space-y-8 divide-y divide-gray-100">

                   
                    <div className="flex justify-between items-center lg:hidden pb-2">
                        <span className="font-bold text-xl text-slate-900">Filters</span>
                        <button onClick={() => setIsMobileOpen(false)} className="text-slate-400 hover:text-slate-900 text-2xl">&times;</button>
                    </div>

                   
                    <div className="pt-2">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Department</h3>
                        <ul className="space-y-1">
                            <li>
                                <button 
                                    onClick={() => updateFilter('category', 'all')}
                                    className={`text-sm w-full text-left px-3 py-2 rounded-md transition-all duration-200 flex justify-between items-center ${
                                        filters.category === 'all' || !filters.category 
                                        ? 'bg-slate-100 text-slate-900 font-bold' 
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    All Categories
                                </button>
                            </li>
                            {CATEGORIES.map(cat => (
                                <li key={cat}>
                                    <button
                                        onClick={() => updateFilter('category', cat)}
                                        className={`text-sm w-full text-left px-3 py-2 rounded-md transition-all duration-200 flex justify-between items-center ${
                                            filters.category === cat 
                                            ? 'bg-slate-100 text-slate-900 font-bold' 
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                   
                    <div className="pt-6">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Price</h3>
                        <form onSubmit={handlePriceApply} className="flex items-center gap-2">
                            <div className="relative w-full">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={minPriceInput}
                                    onChange={(e) => setMinPriceInput(e.target.value)}
                                    className="w-full pl-6 pr-2 py-2 border border-slate-200 rounded-md text-sm focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition placeholder-slate-400"
                                />
                            </div>
                            <span className="text-slate-300">-</span>
                            <div className="relative w-full">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={maxPriceInput}
                                    onChange={(e) => setMaxPriceInput(e.target.value)}
                                    className="w-full pl-6 pr-2 py-2 border border-slate-200 rounded-md text-sm focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition placeholder-slate-400"
                                />
                            </div>
                            <button 
                                type="submit"
                                className="p-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-md hover:bg-slate-900 hover:text-white hover:border-slate-900 transition shadow-sm"
                            >
                                <i className="bi bi-chevron-right"></i>
                            </button>
                        </form>
                    </div>

                    <div className="pt-6">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Avg. Customer Review</h3>
                        <div className="space-y-1">
                            {[4, 3, 2, 1].map((star) => (
                                <button 
                                    key={star} 
                                    onClick={() => updateFilter('rating', star)}
                                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md transition group ${filters.rating === star ? 'bg-yellow-50' : 'hover:bg-slate-50'}`}
                                >
                                    <div className="flex text-yellow-400 text-xs space-x-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <i key={i} className={`bi ${i < star ? 'bi-star-fill' : 'bi-star text-slate-200 group-hover:text-slate-300'}`}></i>
                                        ))}
                                    </div>
                                    <span className={`text-xs font-medium ${filters.rating === star ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-900'}`}>& Up</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    
                    <div className="pt-6">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Availability</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 accent-slate-900 cursor-pointer" />
                                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition">Include Out of Stock</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 accent-slate-900 cursor-pointer" defaultChecked />
                                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition">Prime / Fast Delivery</span>
                            </label>
                        </div>
                    </div>
                    
                  
                    {(filters.category !== 'all' || filters.minPrice || filters.maxPrice || filters.rating) && (
                         <div className="pt-6">
                            <button 
                                onClick={() => {
                                    setFilters({ ...initialFilters, rating: null });
                                    setMinPriceInput('');
                                    setMaxPriceInput('');
                                    onFilterChange({ ...initialFilters, rating: null });
                                }}
                                className="w-full py-2 border border-dashed border-slate-300 text-slate-500 text-xs font-bold rounded-lg hover:border-slate-900 hover:text-slate-900 transition"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}

                </div>
            </div>
            
            
            {isMobileOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileOpen(false)}></div>}
        </div>
    );
};

export default FilterSidebar;