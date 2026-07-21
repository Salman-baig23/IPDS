"use client";
import React, { useState } from 'react';
import { CloudDownload, Loader2, Globe, Terminal, RefreshCcw, Zap } from "lucide-react";

export default function ScraperManager() {
    const [keywords, setKeywords] = useState({ daraz: "", ebay: "", flipkart: "" });
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
    const [isSyncingAll, setIsSyncingAll] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (msg: string) => setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);

    const runScraper = async (platform: string, keyword: string) => {
        if (!keyword.trim()) {
            addLog(`⚠️ ${platform.toUpperCase()}: Keyword missing!`);
            return false;
        }

        setLoading(prev => ({ ...prev, [platform]: true }));
        addLog(`⏳ ${platform.toUpperCase()}: Extracting data for "${keyword}"...`);

        try {
           
            const res = await fetch('/api/admin/trigger-scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platform, keyword, category: "new" }) 
            });
            
            const data = await res.json();
            if (data.success) {
              
                addLog(`✅ ${platform.toUpperCase()}: ${data.message} (${data.newlyAdded} New, ${data.comparisonsUpdated} Updated)`);
            } else {
                addLog(`❌ ${platform.toUpperCase()}: ${data.message}`);
            }
        } catch (error) {
            addLog(`❌ ${platform.toUpperCase()}: Connection failed.`);
        } finally {
            setLoading(prev => ({ ...prev, [platform]: false }));
        }
    };

    const runAllScrapers = async () => {
        const platforms = ['daraz', 'ebay', 'flipkart'];
        const activePlatforms = platforms.filter(p => (keywords as any)[p].trim() !== "");

        if (activePlatforms.length === 0) return alert("Kam se kam ek keyword to likho bhai!");

        setIsSyncingAll(true);
        addLog(`🚀 GLOBAL SYNC: Starting extraction...`);

        for (const platform of activePlatforms) {
            await runScraper(platform, (keywords as any)[platform]);
        }

        setIsSyncingAll(false);
        addLog(`🏁 GLOBAL SYNC: Completed.`);
    };

    return (
      
        <div className="p-8 space-y-10 bg-[#020617] min-h-screen text-slate-200 flex flex-col relative pb-32">
            
            {/* White bar fix hack */}
            <style dangerouslySetInnerHTML={{ __html: `
                body, html { background-color: #020617 !important; }
            ` }} />

            {/* Header */}
            <div className="flex justify-between items-center bg-slate-900 p-10 rounded-4xl border border-slate-800 shadow-2xl relative overflow-hidden shrink-0">
                <div className="z-10">
                    <h1 className="text-4xl font-black text-white flex items-center gap-4 italic uppercase">
                        <Globe className="text-blue-500" size={32} /> SCRAPER CONTROL
                    </h1>
                </div>

                <button 
                    onClick={runAllScrapers}
                    disabled={isSyncingAll}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-3xl font-black text-sm uppercase flex items-center gap-3 transition-all shadow-xl disabled:opacity-50 active:scale-95"
                >
                    {isSyncingAll ? <RefreshCcw className="animate-spin" /> : <Zap size={20} />}
                    {isSyncingAll ? 'Syncing...' : 'Sync All Platforms'}
                </button>
            </div>

         
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 shrink-0">
                {[
                    { id: 'daraz', name: 'Daraz', color: 'orange', icon: '🛒' },
                    { id: 'ebay', name: 'eBay', color: 'blue', icon: '🌍' },
                    { id: 'flipkart', name: 'Flipkart', color: 'yellow', icon: '📦' }
                ].map((site) => (
                    <div key={site.id} className="bg-slate-900 border border-slate-800 p-8 rounded-4xl shadow-xl hover:border-slate-700 transition-colors group">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black text-white italic">{site.name}</h3>
                            <span className="text-2xl group-hover:scale-110 transition-transform">{site.icon}</span>
                        </div>
                        <input 
                            type="text" 
                            value={(keywords as any)[site.id]} 
                            onChange={(e) => setKeywords({...keywords, [site.id]: e.target.value})} 
                            placeholder={`Enter keyword...`} 
                            className="w-full bg-slate-950 border border-slate-800 py-3 px-5 rounded-full text-white mb-4 focus:ring-2 ring-blue-600 outline-none placeholder:text-slate-700 font-medium" 
                        />
                        <button 
                            onClick={() => runScraper(site.id, (keywords as any)[site.id])} 
                            disabled={loading[site.id] || isSyncingAll} 
                            className="w-full py-3 rounded-full font-black text-[10px] uppercase bg-slate-800 hover:bg-slate-700 text-white transition flex justify-center gap-2 active:scale-95 border border-slate-700 shadow-lg"
                        >
                            {loading[site.id] ? <Loader2 className="animate-spin" size={14} /> : <CloudDownload size={14}/>}
                            SCRAPE
                        </button>
                    </div>
                ))}
            </div>

          
            <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 p-6 h-64 overflow-y-auto font-mono text-[11px] space-y-2 shadow-inner custom-scrollbar">
                <div className="flex items-center gap-2 text-blue-500 mb-4 font-bold uppercase sticky top-0 bg-slate-900 py-1">
                    <Terminal size={14}/> Live Activity Logs
                </div>
                {logs.length === 0 ? <span className="text-slate-600 italic">System Ready... Waiting for commands.</span> : logs.map((log, i) => (
                    <div key={i} className={`text-slate-400 ${i === 0 ? "text-emerald-400 font-bold" : ""}`}>{log}</div>
                ))}
            </div>

           
            <div className="shrink-0 h-10"></div>
        </div>
    );
}