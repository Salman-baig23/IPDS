"use client";
import React from 'react';
import { ExternalLink, Tag, ChevronRight } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

const PriceComparison = ({ items }: { items: any[] }) => {
    const { convertPrice } = useCurrency();

    if (!items || items.length === 0) return null;

    return (
        <div className="mt-12 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Tag className="text-blue-600" size={20} /> Compare Prices Across Stores
                </h3>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase">
                    Best Deals Found
                </span>
            </div>

            <div className="divide-y divide-slate-100">
                {items.map((item, index) => (
                    <div key={index} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 text-xs">
                                {item.source.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">{item.source}</p>
                                <p className="text-xs text-slate-500 line-clamp-1">{item.originalTitle}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="text-lg font-black text-slate-900">{convertPrice(item.price)}</p>
                                {index === 0 && <p className="text-[10px] font-bold text-green-600 uppercase">Lowest Price</p>}
                            </div>
                            <a 
                                href={item.link} 
                                target="_blank" 
                                className="bg-slate-900 text-white p-3 rounded-xl hover:bg-blue-600 transition shadow-md"
                            >
                                <ExternalLink size={18} />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PriceComparison;