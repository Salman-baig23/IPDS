"use client";
import React, { useState, useEffect } from 'react';
import { Flame, Zap, Loader2, RefreshCcw } from 'lucide-react';


interface Props {
    onSuccess: () => void;
}

const DealMakerTool = ({ onSuccess }: Props) => {
    const [isMounted, setIsMounted] = useState(false);
    const [loading, setLoading] = useState(false);
    
 
    const [config, setConfig] = useState({ 
        discount: 40, 
        limit: 8 
    });

    useEffect(() => { setIsMounted(true); }, []);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/manual-deals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ discountPercent: config.discount, limit: config.limit })
            });
            const data = await res.json();
            
            if (data.success) {
               
                onSuccess(); 
            }
        } catch (e) { console.error("Failed!"); }
        finally { setLoading(false); }
    };

    const handleReset = async () => {
        if(!confirm("Are you sure you want to end all active deals?")) return;
        setLoading(true);
        try {
            const res = await fetch('/api/admin/manual-deals', { method: 'DELETE' });
            const data = await res.json();
            
            if (data.success) {
              
                onSuccess();
            }
        } catch (e) { console.error("Reset failed!"); }
        finally { setLoading(false); }
    };

    if (!isMounted) return null;

    return (
        <div className="bg-[#0f172a] rounded-4xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="bg-linear-to-r from-orange-600 to-red-600 p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Flame size={24} className="text-white fill-white" />
                    <h3 className="font-black text-white uppercase tracking-tighter">Promo Control</h3>
                </div>
                <button 
                    onClick={handleReset}
                    className="p-2 bg-white/10 hover:bg-red-500 text-white rounded-lg transition-all"
                >
                    <RefreshCcw size={18} />
                </button>
            </div>
            
            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between">
                            Set Discount <span>{config.discount ?? 0}%</span>
                        </label>
                        <input 
                            type="range" 
                            min="10" 
                            max="80" 
                            className="w-full h-2 bg-slate-800 rounded-lg appearance-none accent-orange-500 cursor-pointer" 
                         
                            value={config.discount ?? 10} 
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setConfig({ ...config, discount: isNaN(val) ? 10 : val });
                            }} 
                        />
                    </div>

                   
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">How many products?</label>
                        <input 
                            type="number" 
                          
                            value={config.limit ?? ""} 
                            className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl font-bold text-white outline-none focus:border-orange-500" 
                            placeholder="Enter limit..."
                            onChange={(e) => {
                                const val = e.target.value === "" ? 0 : parseInt(e.target.value);
                                setConfig({ ...config, limit: isNaN(val) ? 0 : val });
                            }} 
                        />
                    </div>
                </div>

                <button 
                    onClick={handleGenerate} 
                    disabled={loading} 
                    className="w-full py-4 bg-white text-slate-950 font-black rounded-2xl hover:bg-orange-500 hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} className="fill-current" />}
                    ACTIVATE FLASH DEALS
                </button>
            </div>
        </div>
    );
};

export default DealMakerTool;