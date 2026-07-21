"use client";
import React, { useState } from 'react';
import { Trash2, Save, Server, Database, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

export default function SettingsPage() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

   
    const handleClearDatabase = async () => {
        if(!confirm("Are you sure? This will delete ALL products from the database!")) return;

        setLoading(true);
        setStatus("Clearing Database...");

        try {
            const res = await fetch('/api/admin/clear-db', { method: 'DELETE' });
            const data = await res.json();
            
            if (res.ok) {
                setStatus("✅ Database Cleared Successfully!");
            } else {
                setStatus(`❌ Error: ${data.message}`);
            }
        } catch (error) {
            setStatus("❌ Network Error");
        } finally {
            setLoading(false);
        }
    };

    return (
        
        <div className="h-screen bg-[#020617] text-slate-200 p-4 md:p-10 font-sans flex flex-col overflow-hidden relative">
            
            
            <style dangerouslySetInnerHTML={{ __html: `
                body, html { background-color: #020617 !important; }
            ` }} />

            <div className="shrink-0 mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight uppercase italic">Admin Settings</h1>
            </div>

           
            <div className="flex-1 min-h-0 overflow-y-auto space-y-8 pr-2 custom-scrollbar">
                
                
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Server className="text-blue-500"/> Admin Profile
                    </h3>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white border-2 border-slate-700 shadow-lg">
                            {session?.user?.name?.charAt(0) || "A"}
                        </div>
                        <div>
                            <p className="text-white font-bold text-lg">{session?.user?.name || "Admin User"}</p>
                            <p className="text-slate-400">{session?.user?.email || "admin@ipds.com"}</p>
                            <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs rounded mt-1 inline-block border border-green-500/20 font-bold">
                                Super Admin
                            </span>
                        </div>
                    </div>
                </div>

                
                <div className="bg-red-900/10 border border-red-500/30 p-6 rounded-2xl shadow-xl">
                    <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center gap-2">
                        <Database className="w-5 h-5"/> Database Maintenance
                    </h3>
                    <p className="text-slate-400 text-sm mb-6">
                        Use this to remove all scraped products. Useful when you want to re-scrape fresh data.
                    </p>

                    <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-red-500/20 shadow-inner">
                        <div>
                            <p className="text-white font-bold">Clear All Products</p>
                            <p className="text-xs text-slate-500">This action cannot be undone.</p>
                        </div>
                        <button 
                            onClick={handleClearDatabase} 
                            disabled={loading}
                            className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition disabled:opacity-50 active:scale-95 shadow-lg"
                        >
                            {loading ? <Loader2 className="animate-spin w-4 h-4"/> : <Trash2 className="w-4 h-4"/>}
                            Reset Database
                        </button>
                    </div>
                    
                    {status && (
                        <p className={`mt-4 text-sm font-bold ${status.includes("Success") ? "text-green-400" : "text-red-400"}`}>
                            {status}
                        </p>
                    )}
                </div>

               
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl mb-10">
                    <h3 className="text-lg font-bold text-white mb-4">System Info</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-slate-950 rounded border border-slate-800">
                            <span className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Environment</span>
                            <p className="text-white font-mono font-bold">Production</p>
                        </div>
                        <div className="p-3 bg-slate-950 rounded border border-slate-800">
                            <span className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Database</span>
                            <p className="text-green-400 font-mono font-bold">Connected</p>
                        </div>
                        <div className="p-3 bg-slate-950 rounded border border-slate-800">
                            <span className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Scraper Engine</span>
                            <p className="text-blue-400 font-mono font-bold">Puppeteer (Multi-Thread)</p>
                        </div>
                        <div className="p-3 bg-slate-950 rounded border border-slate-800">
                            <span className="text-slate-500 text-[10px] uppercase font-black tracking-widest">API Status</span>
                            <p className="text-green-400 font-mono font-bold">Online</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}