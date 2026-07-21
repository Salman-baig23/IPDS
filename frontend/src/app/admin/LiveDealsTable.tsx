"use client";
import React, { useEffect, useState } from 'react';
import { Tag, ExternalLink, Loader2, RefreshCw, Undo2, Edit3, Banknote, Search, PlusCircle, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';


interface Props {
    refreshTrigger?: number;
}

const LiveDealsTable = ({ refreshTrigger = 0 }: Props) => {
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const { convertPrice } = useCurrency();

    // UI States
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    
    // Toast & Modal
    const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [newDiscountVal, setNewDiscountVal] = useState("25");

    const showToast = (msg: string, type: 'success' | 'error') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchDeals = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/products/deals');
            const data = await res.json();
            if (data.success) setDeals(data.products);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchDeals();
    }, [refreshTrigger]); 

   
    const handleSearch = async (val: string) => {
        setSearchQuery(val);
        if (!val || val.trim() === "") { setSearchResults([]); setIsSearching(false); return; }
        if (val.length < 3) { setSearchResults([]); return; }
        setIsSearching(true);
        try {
            const res = await fetch(`/api/admin/search-catalog?q=${val}`);
            const data = await res.json();
            if (data.success) setSearchResults(data.products);
        } catch (e) { console.error(e); }
        finally { setIsSearching(false); }
    };

   
    const handleIndividualReset = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/individual-deal?id=${id}`, { method: 'DELETE' });
            if ((await res.json()).success) {
                showToast("Deal removed successfully!", "success");
                fetchDeals();
            }
        } catch (e) { showToast("Failed to reset price", "error"); }
    };

    const submitUpdate = async () => {
        if (!selectedId || isNaN(Number(newDiscountVal))) return;
        setUpdatingId(selectedId);
        try {
            const res = await fetch('/api/admin/individual-deal', {
                method: 'PATCH',
                body: JSON.stringify({ productId: selectedId, newDiscount: Number(newDiscountVal) })
            });
            if ((await res.json()).success) {
                showToast(`Discount updated to ${newDiscountVal}%`, "success");
                fetchDeals();
                setSearchResults([]); 
                setSearchQuery("");
                setShowModal(false);
            }
        } catch (e) { showToast("Update failed", "error"); }
        finally { setUpdatingId(null); }
    };

    return (
        <div className="space-y-6 relative">
            
          
            {toast && (
                <div className={`fixed bottom-10 right-10 z-100 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-right-10 duration-300 border ${
                    toast.type === 'success' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-rose-500 text-white border-rose-400'
                }`}>
                    {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <span className="font-bold text-sm tracking-wide">{toast.msg}</span>
                </div>
            )}

           
            {showModal && (
                <div className="fixed inset-0 z-110 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-[#0f172a] border border-slate-800 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-8 space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-black text-white uppercase italic">Apply Discount</h3>
                                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><X size={20}/></button>
                            </div>
                            <div className="space-y-4">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Enter Percentage (%)</label>
                                <div className="relative">
                                    <input 
                                        type="number"
                                        value={newDiscountVal}
                                        onChange={(e) => setNewDiscountVal(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 p-5 rounded-2xl text-2xl font-black text-blue-400 outline-none focus:border-blue-500 transition-all"
                                    />
                                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 font-black text-xl">%</span>
                                </div>
                            </div>
                            <button 
                                onClick={submitUpdate}
                                disabled={updatingId !== null}
                                className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3"
                            >
                                {updatingId ? <Loader2 className="animate-spin" /> : <PlusCircle size={20}/>}
                                CONFIRM & PUSH DEAL
                            </button>
                        </div>
                    </div>
                </div>
            )}

            
            <div className="relative bg-[#0f172a] p-6 rounded-4xl border border-slate-800 shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                    <Search className="text-blue-500" size={20} />
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Find Item to Discount</h4>
                </div>
                <div className="relative">
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Search product by title..."
                        className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl text-white font-bold outline-none focus:border-blue-500 transition-all pl-12"
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    {isSearching && <Loader2 size={20} className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-blue-500" />}
                </div>

                {searchQuery !== "" && searchResults.length > 0 && (
                    <div className="absolute left-0 right-0 top-[110%] bg-[#1e293b] border border-slate-700 rounded-3xl mt-2 z-50 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
                        {searchResults.map((item) => (
                            <div key={item._id} className="p-4 border-b border-slate-700 last:border-0 flex items-center justify-between hover:bg-slate-800 transition-colors">
                                <div className="flex items-center gap-4">
                                    <img src={item.image} className="w-10 h-10 object-contain bg-white rounded-lg p-1" />
                                    <div>
                                        <p className="text-sm font-bold text-white line-clamp-1">{item.title}</p>
                                        <p className="text-[10px] text-slate-400 font-black tracking-tighter">Price: {convertPrice(item.price)}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => { setSelectedId(item._id); setShowModal(true); }}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-black transition-all"
                                >
                                    <PlusCircle size={14} /> ADD DEAL
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

          
            <div className="bg-[#0f172a] rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-500"><Tag size={20} /></div>
                        <div>
                            <h3 className="font-black text-white uppercase tracking-tighter">Active Deal Management</h3>
                        </div>
                    </div>
                    <button onClick={fetchDeals} className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-400 transition-all border border-slate-700">
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/80 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            <tr>
                                <th className="p-6">Product Details</th>
                                <th className="p-6 text-center">Pricing Breakdown</th>
                                <th className="p-6 text-right">Quick Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {deals.length > 0 ? deals.map((item) => {
                                const savings = item.originalPrice - item.price;
                                const dropPercent = Math.round((savings / item.originalPrice) * 100);
                                return (
                                    <tr key={item._id} className="hover:bg-white/2 transition-colors group">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <img src={item.image} className="w-14 h-14 object-contain bg-white rounded-2xl p-2 shadow-lg" />
                                                <div className="max-w-[200px]">
                                                    <p className="text-sm font-bold text-slate-200 truncate">{item.title}</p>
                                                    <p className="text-[10px] text-blue-500 font-black uppercase">{item.source}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[11px] text-slate-500 line-through font-bold">{convertPrice(item.originalPrice)}</span>
                                                    <span className="bg-red-500/10 text-red-500 text-[10px] font-black px-2 py-0.5 rounded-full">-{dropPercent}%</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-emerald-500 font-bold text-xs">
                                                    <Banknote size={12} /> Save {convertPrice(savings)}
                                                </div>
                                                <div className="text-lg font-black text-white tracking-tighter">{convertPrice(item.price)}</div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex justify-end gap-2.5">
                                                <button 
                                                    onClick={() => { setSelectedId(item._id); setShowModal(true); }}
                                                    className="p-3 bg-blue-500/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded-2xl transition-all"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleIndividualReset(item._id)}
                                                    className="p-3 bg-red-500/10 text-red-400 hover:bg-red-600 hover:text-white rounded-2xl transition-all"
                                                >
                                                    <Undo2 size={16} />
                                                </button>
                                                <a href={`/product/details?id=${item._id}`} target="_blank" className="p-3 bg-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all">
                                                    <ExternalLink size={16} />
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }) : (
                                <tr>
                                    <td colSpan={3} className="p-24 text-center">
                                        <p className="text-sm font-black uppercase tracking-widest text-slate-500 opacity-30">No active promotions</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LiveDealsTable;