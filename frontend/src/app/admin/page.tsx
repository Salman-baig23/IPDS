"use client";
import React, { useEffect, useState } from 'react';
import { Users, Search, TrendingUp, Activity, RefreshCcw, AlertCircle } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useSession } from "next-auth/react"; 
import DealMakerTool from './DealMakerTool';
import LiveDealsTable from './LiveDealsTable'; 

export default function AdminDashboard() {
    const [stats, setStats] = useState({ totalUsers: 0, totalUsage: 0, topKeywords: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const router = useRouter();
    

    const { data: session, status } = useSession();

   
    const [refreshCount, setRefreshCount] = useState(0);
    const triggerRefresh = () => setRefreshCount(prev => prev + 1);


    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => { setIsMounted(true); }, []);

    useEffect(() => {
        const syncLogout = (e: StorageEvent) => {
            if (e.key === "force-logout") {
                window.location.reload(); 
            }
        };
        window.addEventListener("storage", syncLogout);
        return () => window.removeEventListener("storage", syncLogout);
    }, []);

  
    useEffect(() => {
        if (status === "loading") return;

        if (status === "unauthenticated") {
            console.log("🔒 Session Ended! Redirecting...");
            router.replace("/auth/signin"); 
            router.refresh();
        } else if (status === "authenticated") {
            const userRole = (session?.user as any)?.role;
            if (userRole !== "admin" && userRole !== "primary_admin") {
                console.log("🚫 Unauthorized Role:", userRole);
                router.replace("/"); 
            }
        }
    }, [status, session, router]);

    const fetchStats = async () => {
        if (status !== "authenticated") return;
        setLoading(true);
        setError("");
        try {
            const res = await fetch('/api/admin/stats');
            if (!res.ok) throw new Error("Failed to fetch data");
            const data = await res.json();
            if (data.success) {
                setStats(data.stats);
            }
        } catch (err) {
            setError("Failed to load insights. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === "authenticated") {
            fetchStats();
        }
    }, [status]);

    
    const maxCount = stats.topKeywords.length > 0 ? Math.max(...stats.topKeywords.map((k: any) => k.count)) : 0;

    
    if (!isMounted || status === "loading" || loading) return <DashboardSkeleton />;

    return (
       
        <div className="p-6 md:p-10 space-y-8 bg-[#020617] min-h-screen text-white font-sans selection:bg-blue-500/30 relative">
            
            
            <style dangerouslySetInnerHTML={{ __html: `
                body, html { background-color: #020617 !important; }
            ` }} />
            
           
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-purple-500">
                        SYSTEM INSIGHTS
                    </h1>
                    <p className="text-slate-400 text-sm font-medium mt-1">Real-time platform performance metrics.</p>
                </div>
                <button 
                    onClick={fetchStats} 
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-full transition-all active:scale-95 text-sm font-bold text-slate-300"
                >
                    <RefreshCcw size={16} /> Refresh Data
                </button>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-400">
                    <AlertCircle size={20} />
                    <span className="font-bold">{error}</span>
                </div>
            )}

           
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    icon={<Users size={28} />} 
                    label="Total Users" 
                    value={stats.totalUsers} 
                    color="blue" 
                    trend="+12% this week"
                />
                <StatCard 
                    icon={<Search size={28} />} 
                    label="Total Searches" 
                    value={stats.totalUsage} 
                    color="purple" 
                    trend="Live updates"
                />
                <StatCard 
                    icon={<Activity size={28} />} 
                    label="System Status" 
                    value="Active" 
                    color="green" 
                    trend="Uptime: 99.9%"
                    isText={true}
                />
            </div>

            
            <div className="space-y-6 w-full">
                <div className="flex items-center gap-3">
                    <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
                    <h2 className="text-xl font-bold text-white tracking-tight italic uppercase">Promotional Management</h2>
                </div>
                
                <DealMakerTool onSuccess={triggerRefresh} />
                <LiveDealsTable refreshTrigger={refreshCount} />
            </div>

            
            <div className="bg-[#0f172a]/50 backdrop-blur-md p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">Top Product Queries</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Based on user search volume</p>
                    </div>
                </div>
                
                <div className="space-y-6">
                    {stats.topKeywords.length === 0 ? (
                        <div className="text-center py-10 text-slate-500 font-medium">No search data available yet.</div>
                    ) : (
                        stats.topKeywords.map((item: any, index: number) => {
                            const percentage = (item.count / maxCount) * 100;
                            return (
                                <div key={index} className="group">
                                    <div className="flex justify-between items-end mb-2 px-1">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-sm font-black w-6 ${index < 3 ? 'text-blue-400' : 'text-slate-600'}`}>
                                                #{index + 1}
                                            </span>
                                            <span className="text-lg font-bold capitalize text-slate-200 group-hover:text-blue-400 transition-colors">
                                                {item.keyword}
                                            </span>
                                        </div>
                                        <span className="text-xs font-bold text-slate-500">{item.count} hits</span>
                                    </div>
                                    <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden relative">
                                        <div 
                                            className="h-full bg-linear-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-1000 ease-out group-hover:brightness-125 relative overflow-hidden"
                                            style={{ width: `${percentage}%` }}
                                        >
                                            <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:animate-shimmer"></div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

          
            <div className="h-10"></div>
        </div>
    );
}

const StatCard = ({ icon, label, value, color, trend, isText = false }: any) => {
    const colorClasses: any = {
        blue: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        purple: "bg-purple-500/10 text-purple-500 border-purple-500/20",
        green: "bg-green-500/10 text-green-500 border-green-500/20",
    };
    return (
        <div className="bg-[#0f172a] p-6 rounded-3xl border border-slate-800 hover:border-slate-600 transition-all duration-300 shadow-lg group">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${colorClasses[color]} border`}>{icon}</div>
                {trend && <span className="text-[10px] font-bold bg-slate-800 text-slate-400 px-2 py-1 rounded-full">{trend}</span>}
            </div>
            <div>
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">{label}</p>
                <h2 className={`text-4xl font-black text-white group-hover:scale-105 transition-transform origin-left ${isText ? 'text-2xl mt-2' : ''}`}>{value}</h2>
            </div>
        </div>
    );
};

const DashboardSkeleton = () => (
    <div className="p-10 space-y-10 bg-[#020617] min-h-screen">
        <style dangerouslySetInnerHTML={{ __html: `body, html { background-color: #020617 !important; }` }} />
        <div className="h-10 w-64 bg-slate-800 rounded-xl animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-800/50 rounded-3xl animate-pulse border border-slate-800"></div>)}
        </div>
        <div className="h-96 bg-slate-800/50 rounded-[2.5rem] animate-pulse border border-slate-800"></div>
    </div>
);