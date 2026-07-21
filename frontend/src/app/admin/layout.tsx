"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { LayoutDashboard, ShoppingBag, Users, Settings, LogOut, Store, Menu, X, Database } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(true); 
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();


  useEffect(() => {
    const syncLogout = (e: StorageEvent) => {
      if (e.key === "force-logout" && e.newValue) { 
        console.log("📢 Logout signal received!");
        window.location.reload(); 
      }
    };
    window.addEventListener("storage", syncLogout);
    return () => window.removeEventListener("storage", syncLogout);
  }, []);

  useEffect(() => {
     
      if (status === "loading") return;
      
     
      if (status === "unauthenticated") {
          console.log("🔒 Redirecting: No Session");
          router.replace("/"); 
      } else if (status === "authenticated") {
          const userRole = (session?.user as any)?.role;
        
          if (userRole && userRole !== "admin" && userRole !== "primary_admin") {
              console.log("🚫 Redirecting: Invalid Role", userRole);
              router.replace("/");
          }
      }
  }, [status, session, router]);

  
  useEffect(() => { 
      if(window.innerWidth < 1024) setSidebarOpen(false); 
  }, [pathname]);

  const AdminLink = ({ href, icon: Icon, text }: any) => {
    const isActive = pathname === href;
    return (
      <Link href={href} 
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 mb-2 font-medium ${
          isActive 
            ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`}
      >
        <Icon className="w-5 h-5" />
        <span>{text}</span>
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      
      
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
            <h1 className="font-bold text-xl text-white tracking-wide">IPDS <span className="text-blue-500">Admin</span></h1>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
                <X />
            </button>
        </div>

        <div className="p-4 overflow-y-auto h-[calc(100vh-4rem)] flex flex-col">
            <div className="flex-1">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 mt-2 px-2">Main Menu</p>
                
                <AdminLink href="/admin" icon={LayoutDashboard} text="Dashboard" />
                <AdminLink href="/admin/scraper" icon={Database} text="Scraper Manager" />
                <AdminLink href="/admin/products" icon={ShoppingBag} text="All Products" />
                <AdminLink href="/admin/users" icon={Users} text="Users" />
                <AdminLink href="/admin/settings" icon={Settings} text="Settings" />
            </div>

            <div className="mt-auto pt-4 border-t border-slate-800">
                <Link href="/" target="_blank" className="flex items-center gap-3 px-4 py-3 text-emerald-400 hover:bg-emerald-900/20 rounded-xl transition mb-2">
                    <Store className="w-5 h-5" />
                    <span className="font-bold">Go to Store</span>
                </Link>

                <button 
                  onClick={() => {
                    localStorage.setItem("force-logout", Date.now().toString());
                    signOut({ callbackUrl: "/" });
                  }} 
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-900/20 rounded-xl transition"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-bold">Sign Out</span>
                </button>
            </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 lg:hidden shrink-0">
              <span className="font-bold text-white">Admin Panel</span>
              <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-300">
                <Menu />
              </button>
          </header>

          <main className="flex-1 overflow-y-auto p-4 lg:p-8 bg-slate-950">
              <div className="max-w-7xl mx-auto">
                  {children}
              </div>
          </main>
      </div>

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}