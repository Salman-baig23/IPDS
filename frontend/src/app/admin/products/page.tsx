"use client";
import React, { useEffect, useState } from 'react';

interface Product {
    _id: string;
    title: string;
    price: number;
    image: string;
    source: string;
    link: string;
    category: string[];
    views: number;
    scrapedAt?: string;
    createdAt?: string;
    realReviews?: any[];
    
    sentimentSummary?: {
        overall_score: number;
        positive_points: string[];
        negative_points: string[];
    };
}
interface ModalState {
    isOpen: boolean;
    productId: string | null;
    type: 'single' | 'bulk';
    purgeType?: 'price' | 'image' | 'link';
}

interface ToastState {
    msg: string;
    type: 'success' | 'error';
}

const Icons = {
    Refresh: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
    ),
    ExternalLink: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    ),
    MessageSquare: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    ),
    Trash: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
    ),
    Package: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
    ),
    Search: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    ),
    Filter: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
    ),
    EyeOff: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
    ),
    Calendar: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
    ),
    Globe: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
    ),
    Layers: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
    ),
    AlertTriangle: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    ),
    Terminal: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
    ),
    Eye: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
    ),
    Zap: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    ),
    Cpu: ({ size = 20, className = "" }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
    )
};

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isAILoading, setIsAILoading] = useState(false);
    const [isStopping, setIsStopping] = useState(false);
    const [syncAbortController, setSyncAbortController] = useState<AbortController | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [timeFilter, setTimeFilter] = useState("all"); 
    const [actionLoading, setActionLoading] = useState<{ [key: string]: boolean }>({});
    const [logs, setLogs] = useState<string[]>(["System Ready... Listening for data commands."]);
    
    const [modal, setModal] = useState<ModalState>({ isOpen: false, productId: null, type: 'single' });
    const [toast, setToast] = useState<ToastState | null>(null);

    useEffect(() => {
        if (toast) { const timer = setTimeout(() => setToast(null), 3000); return () => clearTimeout(timer); }
    }, [toast]);

    const addLog = (msg: string) => {
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 5));
    };

    const matchesTimeFilter = (productDate?: string) => {
        if (timeFilter === "all" || !productDate) return true;
        const now = new Date();
        const scrapedDate = new Date(productDate);
        const diffInMs = now.getTime() - scrapedDate.getTime();
        const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
        if (timeFilter === "24h") return diffInMs <= (1000 * 60 * 60 * 24);
        if (timeFilter === "7d") return diffInDays <= 7;
        if (timeFilter === "15d") return diffInDays <= 15;
        if (timeFilter === "30d") return diffInDays <= 30;
        return true;
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/products?limit=50000');
            const data = await res.json();
            if (data.success) setProducts(data.products || []);
        } catch (error) { addLog("Critical: Failed to fetch inventory."); } 
        finally { setLoading(false); }
    };

    useEffect(() => { fetchProducts(); }, []);

    const runNuclearScraper = async () => {
        const count = 20; 
        setIsSyncing(true);
        setIsStopping(false);
        const controller = new AbortController();
        setSyncAbortController(controller);

        addLog(`☢️ NUCLEAR SYNC: Initiating bulk sync for ${count} items...`);
        
        try {
            const pendingSync = products.filter(p => !p.realReviews || p.realReviews.length === 0).slice(0, count);

            let countDone = 0;
            for (const product of pendingSync) {
                let currentStopFlag = false;
                setIsStopping(prev => { currentStopFlag = prev; return prev; });
                
                if (currentStopFlag) {
                    controller.abort(); 
                    addLog("🛑 SYNC STOPPED: User halted process.");
                    break;
                }

                addLog(`📥 Syncing ${product.source}: ${product.title.substring(0, 10)}...`);

                try {
                    const res = await fetch("/api/save-reviews", { 
                        method: "POST", 
                        headers: { "Content-Type": "application/json" },
                        signal: controller.signal,
                        body: JSON.stringify({ 
                            url: product.link, 
                            vendor: product.source, 
                            productId: product._id 
                        }) 
                    });
                    const data = await res.json();
                    if (data.success) {
                        countDone++;
                        addLog(`✅ Done: ${countDone}/${pendingSync.length}`);
                    }
                } catch (e: any) {
                    if (e.name === 'AbortError') break;
                    addLog(`⚠️ Skip: ${product.source} failed.`);
                }
            }
        } catch (error) { 
            addLog("❌ Sync service error."); 
        } finally { 
            setIsSyncing(false); 
            setIsStopping(false);
            setSyncAbortController(null);
            fetchProducts();
        }
    };

    const runBulkAIAnalysis = async () => {
        setIsAILoading(true);
        setIsStopping(false);
        addLog(`🚀 BULK IPDS: Starting smart scan...`);
        
        const pendingTargets = products.filter(p => 
            p.realReviews && 
            p.realReviews.length > 0 && 
            (!p.sentimentSummary || Object.keys(p.sentimentSummary).length === 0 || p.sentimentSummary.overall_score === 0)
        ).slice(0, 500);

        const totalToProcess = pendingTargets.length;
        if (totalToProcess === 0) {
            addLog("✨ All eligible products are already analyzed!");
            setIsAILoading(false);
            return;
        }

        addLog(`📦 Found ${totalToProcess} pending items. Processing...`);

        let count = 0;
        for (const p of pendingTargets) {
            let currentStopFlag = false;
            setIsStopping(prev => { currentStopFlag = prev; return prev; });
            if (currentStopFlag) {
                addLog("🛑 AI STOPPED: Process halted by user.");
                break;
            }

            addLog(`🤖 IPDS: Analyzing ${p.title.substring(0, 15)}...`);
            
            try {
                const res = await fetch("/api/admin/reviews/analyze", { 
                    method: "POST", headers: { "Content-Type": "application/json" }, 
                    body: JSON.stringify({ productId: p._id }) 
                });
                const data = await res.json();
                if (data.success) {
                    count++;
                    setProducts(prev => prev.map(item => 
                        item._id === p._id ? { ...item, sentimentSummary: data.summary } : item
                    ));
                    addLog(`✅ AI COMPLETE: Summary generated for item ${count}/${totalToProcess}`);
                }
            } catch (e) {
                addLog(`❌ AI ERROR: Connection failed.`);
            }
        }

        addLog(`🏁 PROCESS ENDED: ${count} products updated.`);
        setToast({ msg: `Bulk Done: ${count}/${totalToProcess}`, type: 'success' });
        setIsAILoading(false);
        setIsStopping(false);
    };

    const updateDB = async (productId: string, newCategories: string[]) => {
        setProducts(prev => prev.map(p => p._id === productId ? { ...p, category: newCategories } : p));
        await fetch("/api/admin/update-category", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, category: newCategories }) });
        addLog(`Sync: Product ${productId.substring(0,6)} categories updated.`);
    };

    const toggleCategory = (productId: string, category: string, currentCategories: string[]) => {
        let newCategories = Array.isArray(currentCategories) ? [...currentCategories] : [];
        newCategories.includes(category) ? newCategories = newCategories.filter(c => c !== category) : newCategories.push(category);
        updateDB(productId, newCategories);
    };

    const hideProduct = (productId: string) => { updateDB(productId, []); };

    const handleFetchReviews = async (product: Product) => {
        setActionLoading(prev => ({ ...prev, [product._id]: true }));
        addLog(`Connecting to ${product.source} for reviews...`);
        try {
            const res = await fetch("/api/save-reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: product.link, vendor: product.source, productId: product._id }) });
            const data = await res.json();
            if (data.success) { 
                addLog(`Success: ${data.reviews?.length || 0} reviews fetched.`);
                setToast({ msg: `${data.reviews?.length || 0} Review Fetch`, type: 'success' });
                fetchProducts(); 
            }
        } catch (e) { addLog(`❌ Review fetch failed.`); } finally { setActionLoading(prev => ({ ...prev, [product._id]: false })); }
    };

    const handleRunAI = async (product: Product) => {
        const loadingKey = `${product._id}_ai`; 
        setActionLoading(prev => ({ ...prev, [loadingKey]: true }));
        addLog(`🤖 IPDS ANALYSIS: Processing sentiments for ${product.title.substring(0, 15)}...`);
        try {
            const res = await fetch("/api/admin/reviews/analyze", { 
                method: "POST", 
                headers: { "Content-Type": "application/json" }, 
                body: JSON.stringify({ productId: product._id }) 
            });
            const data = await res.json();
            if (data.success) {
                addLog(`✅ AI COMPLETE: Sentiment summary generated.`);
                setToast({ msg: "IPDS Analysis Complete", type: 'success' });
            } else {
                addLog(`❌ AI ERROR: ${data.message}`);
                setToast({ msg: "Analysis Failed", type: 'error' });
            }
        } catch (e) { 
            addLog(`❌ AI Connection Failure.`); 
        } finally { 
            setActionLoading(prev => ({ ...prev, [loadingKey]: false })); 
        }
    };

    const executeDelete = async () => {
        if (!modal.productId) return;
        try {
            const res = await fetch(`/api/admin/delete-product?id=${modal.productId}`, { method: "DELETE" });
            if (res.ok) {
                setProducts(prev => prev.filter(p => p._id !== modal.productId));
                setToast({ msg: "Permanently Deleted", type: 'success' });
                addLog(`Purged: Product ${modal.productId.substring(0,6)} removed.`);
            }
        } catch (error) {}
        setModal({ isOpen: false, productId: null, type: 'single' });
    };

    const executeBulkPurge = async () => {
        const type = modal.purgeType;
        setLoading(true);
        setModal({ isOpen: false, productId: null, type: 'bulk' });
        addLog(`🔥 BULK PURGE: Deleting records with invalid ${type}...`);
        try {
            const res = await fetch("/api/admin/bulk-delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type }) });
            const data = await res.json();
            if (data.success) {
                setProducts(prev => prev.filter(p => {
                    if (type === 'price') return p.price > 0;
                    if (type === 'image') return p.image && p.image !== "" && p.image !== "/placeholder.png";
                    if (type === 'link') return p.link && p.link !== "";
                    return true;
                }));
                addLog(`✅ PURGE COMPLETE: ${data.deletedCount} items removed.`);
                setToast({ msg: `${data.deletedCount} products purged!`, type: 'success' });
            }
        } catch (error) {} finally { setLoading(false); }
    };

    const bulkPurgeTrigger = (type: 'price' | 'image' | 'link') => {
        setModal({ isOpen: true, productId: null, type: 'bulk', purgeType: type });
    };

    const filteredProducts = products.filter(p => {
        const titleMatch = (p.title || "").toLowerCase().includes(searchQuery.toLowerCase());
        const sourceMatch = (p.source || "").toLowerCase().includes(searchQuery.toLowerCase());
        return (titleMatch || sourceMatch) && matchesTimeFilter(p.scrapedAt || p.createdAt);
    });

    return (
       
        <div className="min-h-screen bg-[#020617] text-slate-200 p-4 md:p-6 font-sans flex flex-col relative">
            
            {/* CSS hack for removing the white gap */}
            <style dangerouslySetInnerHTML={{ __html: `
                body, html { background-color: #020617 !important; }
            ` }} />

            {toast && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-100 animate-in slide-in-from-top duration-300">
                    <div className={`px-6 py-3 rounded-2xl border shadow-2xl backdrop-blur-md font-bold text-sm ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
                        {toast.msg}
                    </div>
                </div>
            )}
            
            {modal.isOpen && (
                <div className="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center">
                        <Icons.AlertTriangle className="mx-auto text-red-500 mb-4" size={48} />
                        <h2 className="text-xl font-bold text-white mb-2 italic">ARE YOU SURE?</h2>
                        <p className="text-slate-400 text-sm mb-8">{modal.type === 'bulk' ? `Purge missing ${modal.purgeType}?` : "Delete permanently?"}</p>
                        <div className="flex gap-3">
                            <button onClick={() => setModal({ isOpen: false, productId: null, type: 'single' })} className="flex-1 px-4 py-3 rounded-2xl bg-slate-800 font-bold transition-all">Cancel</button>
                            <button onClick={modal.type === 'bulk' ? executeBulkPurge : executeDelete} className="flex-1 px-4 py-3 rounded-2xl bg-red-600 font-bold transition-all">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-6 mb-6">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 text-white">
                    <div className="flex items-center gap-4 flex-nowrap">
                        <h1 className="text-3xl font-black tracking-tight italic flex items-center gap-3 shrink-0 uppercase">
                            <Icons.Package className="text-blue-500" size={32} /> INVENTORY CONSOLE
                        </h1>
                        <div className="flex items-center gap-1.5 bg-slate-900/50 p-1.5 rounded-xl border border-slate-800 h-fit shrink-0 relative z-10">
                            <button onClick={() => bulkPurgeTrigger('price')} className="px-2 py-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-[9px] font-bold border border-red-500/20 transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer"><Icons.Zap size={10}/> No Price</button>
                            <button onClick={() => bulkPurgeTrigger('image')} className="px-2 py-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-[9px] font-bold border border-red-500/20 transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer"><Icons.Zap size={10}/> No Pic</button>
                            <button onClick={() => bulkPurgeTrigger('link')} className="px-2 py-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-[9px] font-bold border border-red-500/20 transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer"><Icons.Zap size={10}/> No Link</button>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                        {isAILoading && !isStopping ? (
                            <button onClick={() => setIsStopping(true)} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-500 rounded-xl text-[10px] font-black uppercase tracking-wider text-white transition-all shadow-lg shrink-0">
                                <div className="w-2 h-2 bg-white rounded-full animate-ping" /> Stop AI
                            </button>
                        ) : (
                            <button onClick={runBulkAIAnalysis} disabled={isSyncing || isAILoading} className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-[10px] font-black uppercase tracking-wider text-white active:scale-95 transition-all shadow-lg shrink-0">
                                <Icons.Cpu size={14} className={isAILoading ? "animate-spin" : ""} /> Bulk IPDS Analysis (500)
                            </button>
                        )}
                        {isSyncing && !isStopping ? (
                            <button onClick={() => setIsStopping(true)} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-500 rounded-xl text-[10px] font-black uppercase tracking-wider text-white transition-all shadow-lg shrink-0">
                                <div className="w-2 h-2 bg-white rounded-full animate-ping" /> Stop Sync
                            </button>
                        ) : (
                            <button onClick={runNuclearScraper} disabled={isSyncing || isAILoading} className="flex items-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-500 rounded-xl text-[10px] font-black uppercase tracking-wider text-white active:scale-95 transition-all shadow-lg shrink-0">
                                <Icons.Refresh size={14} className={isSyncing ? "animate-spin" : ""} /> Nuclear Sync (20)
                            </button>
                        )}
                        <div className="relative group shrink-0"><Icons.Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500" size={14} /><select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-6 text-[10px] font-bold uppercase outline-none cursor-pointer appearance-none"><option value="all">All Records</option><option value="24h">24 Hours</option><option value="7d">7 Days</option><option value="15d">15 Days</option><option value="30d">30 Days</option></select></div>
                        <div className="relative w-full md:w-48 lg:w-64 min-w-[120px]"><Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} /><input type="text" placeholder="Search..." className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-[13px] focus:border-blue-500 outline-none transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value || "")} /></div>
                        <button onClick={fetchProducts} className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition shrink-0"><Icons.Refresh size={18} className={loading ? "animate-spin text-blue-500" : "text-slate-400"}/></button>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 flex flex-col gap-3">
                        <div className="bg-slate-900/50 border border-slate-800 px-5 py-3 rounded-2xl flex items-center gap-4 shadow-sm">
                            <Icons.Layers className="text-blue-500" size={24}/>
                            <div><div className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Total Products</div><div className="text-xl font-black text-white">{products.length}</div></div>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-800 px-5 py-3 rounded-2xl flex items-center gap-4 shadow-sm">
                            <Icons.Globe className="text-green-500" size={24}/>
                            <div><div className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Live on Site</div><div className="text-xl font-black text-white">{products.filter(p => p.category?.length > 0).length}</div></div>
                        </div>
                    </div>
                    <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-[11px] h-[115px] overflow-hidden shadow-inner relative text-sans text-slate-500">
                        <div className="flex items-center gap-2 text-blue-500 mb-2 font-bold uppercase"><Icons.Terminal size={14}/> Live Activity Logs</div>
                        <div className="space-y-1 opacity-80">{logs.map((log, i) => <div key={i} className={i === 0 ? "text-emerald-400 font-bold" : ""}>{log}</div>)}</div>
                    </div>
                </div>
            </div>

           
            <div className="h-[65vh] overflow-y-auto bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-xl shadow-2xl custom-scrollbar">
                <table className="w-full text-left border-collapse relative">
                    <thead className="sticky top-0 z-20 bg-[#020617] shadow-md border-b border-slate-800">
                        <tr className="text-slate-500 text-[10px] uppercase font-black tracking-widest">
                            <th className="p-5">Product Core</th>
                            <th className="p-5">Price</th>
                            <th className="p-5">Engagement</th>
                            <th className="p-5">Live Status</th> 
                            <th className="p-5 text-center">Catalog Actions</th>
                            <th className="p-5 text-right">Data Ops</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {filteredProducts.map((product) => {
                            const categories = Array.isArray(product.category) ? product.category : [];
                            const isLive = categories.length > 0;
                            const scrapDate = new Date(product.scrapedAt || product.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
                            return (
                                <tr key={product._id} className="hover:bg-slate-800/20 transition-all border-l-2 border-transparent hover:border-blue-500 font-sans">
                                    <td className="p-5 flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-white p-1 shrink-0 shadow-lg"><img src={product.image} className="h-full w-full object-contain" /></div>
                                        <div className="min-w-0 max-w-[200px]"><h3 className="font-bold text-white text-[13px] truncate">{product.title}</h3><span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{product.source}</span></div>
                                    </td>
                                    <td className="p-5 font-mono text-emerald-400 font-bold text-xs italic">Rs. {Number(product.price || 0).toLocaleString()}</td>
                                    <td className="p-5"><span className="flex items-center gap-1.5 text-[11px] text-blue-400 font-bold"><Icons.Eye size={12} /> {product.views || 0}</span></td>
                                    <td className="p-5">
                                        <div className="flex flex-col gap-1">
                                            {isLive ? <span className="flex items-center gap-1.5 text-[10px] text-green-500 font-black uppercase tracking-tighter"><Icons.Globe size={10} className="animate-pulse" /> Active</span> : <span className="flex items-center gap-1.5 text-[10px] text-red-500/70 font-black uppercase tracking-tighter"><Icons.EyeOff size={12} /> Hidden</span>}
                                            <span className="flex items-center gap-1 text-[9px] text-slate-500 font-bold uppercase tracking-tighter"><Icons.Calendar size={10} className="text-blue-500" /> {scrapDate}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex flex-wrap gap-1.5 justify-center max-w-[300px] mx-auto">
                                            {[{id:'best-selling',label:'Best Selling'},{id:'trending',label:'Trending'},{id:'new-in',label:'New In'},{id:'for-you',label:'For You'}].map(cat => (
                                                <button key={cat.id} onClick={() => toggleCategory(product._id, cat.id, categories)} className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border transition-all duration-200 ${categories.includes(cat.id) ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20" : "bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-400"}`}>{cat.label}</button>
                                            ))}
                                            {isLive && <button onClick={() => hideProduct(product._id)} className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase bg-red-500/10 border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white transition">Hide All</button>}
                                        </div>
                                    </td>
                                    <td className="p-5 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <button onClick={() => handleRunAI(product)} disabled={actionLoading[`${product._id}_ai`]} className="p-2 bg-purple-600/10 hover:bg-purple-600 border border-purple-600/30 hover:border-purple-600 rounded-xl transition text-purple-400 hover:text-white relative group">
                                                <Icons.Cpu size={16} className={actionLoading[`${product._id}_ai`] ? 'animate-spin' : ''} />
                                                <span className="absolute -top-1.5 -left-1.5 bg-purple-600 text-white text-[7px] px-1 rounded-full font-black border border-slate-900 opacity-0 group-hover:opacity-100 transition">AI</span>
                                            </button>
                                            <button onClick={() => handleFetchReviews(product)} disabled={actionLoading[product._id]} className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition relative">
                                                <Icons.MessageSquare size={16} className={actionLoading[product._id] ? 'animate-bounce' : 'text-slate-400'} />
                                                <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[8px] px-1.5 rounded-full font-black border border-slate-900">{product.realReviews?.length || 0}</span>
                                            </button>
                                            <button onClick={() => setModal({ isOpen: true, productId: product._id, type: 'single' })} className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl border border-red-500/20 transition-all"><Icons.Trash size={16}/></button>
                                            <a href={`/product/details?id=${product._id}`} target="_blank" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl border border-slate-700 transition"><Icons.ExternalLink size={16}/></a>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="h-10 shrink-0"></div>
        </div>
    );
}