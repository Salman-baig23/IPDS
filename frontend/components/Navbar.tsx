"use client";

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation'; 
import Link from 'next/link';
import { useSession, signOut } from "next-auth/react";
import SettingsDropdown from '@/components/SettingsDropdown';
import { useCart } from '@/context/CartContext';
import { Category } from '@/data/categories';

// 🔥 Naya Context Import Kiya (Bina purani logic chhere)
import { useCurrency } from '@/context/CurrencyContext'; 

interface NavbarProps {
    onSearch?: (query: string) => void;
    allCategories?: Category[];
    suggestions?: string[];
    history?: string[];
    onInputChange?: (query: string) => void;
    onClearHistory?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ 
    onSearch = () => {}, 
    allCategories = [],
    suggestions = [],
    history = [],
    onInputChange = () => {},
    onClearHistory = () => {}
}) => {
    const { data: session, status } = useSession(); 
    const [query, setQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all"); 
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); 
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);
    const { cartCount } = useCart(); 
    const pathname = usePathname();
    const router = useRouter(); 

    // 🔥 Currency context hook call (Asal flag SettingsDropdown mein hai)
    const { currency } = useCurrency();

    const searchParams = useSearchParams();
    useEffect(() => {
        const urlQuery = searchParams.get("q") || searchParams.get("search");
        if (urlQuery) setQuery(urlQuery);
    }, [searchParams]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const controlNavbar = () => {
            if (typeof window !== 'undefined') {
                const currentScrollY = window.scrollY;
                if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
                    setIsVisible(false);
                } else {
                    setIsVisible(true);
                }
                lastScrollY.current = currentScrollY;
            }
        };
        window.addEventListener('scroll', controlNavbar);
        return () => window.removeEventListener('scroll', controlNavbar);
    }, []);

 
const { clearCart } = useCart();

 const handleLogout = async () => {
    clearCart(); 
    localStorage.setItem("force-logout", Date.now().toString());
    await signOut({ redirect: false });
    window.location.href = "/"; 
 };

if (pathname?.startsWith("/admin")) {
    return null;
}

const handleCartClick = (e: React.MouseEvent) => {
    if (status === "loading") {
        e.preventDefault(); 
        return;
    }
    if (status === "unauthenticated") {
        e.preventDefault(); 
        router.push("/auth/signin"); 
    }
};

    const performSearch = (searchTerm: string) => {
        const trimmed = searchTerm.trim();
        if (!trimmed) return;
        
        onSearch(trimmed);
        // @ts-ignore
        const userId = session?.user?.id || session?.user?._id || "guest";
        router.push(`/search?q=${encodeURIComponent(trimmed)}&userId=${userId}`);
        
        setIsSearchFocused(false);
        if (isMobileMenuOpen) setIsMobileMenuOpen(false); 
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault(); 
        performSearch(query);
    };

    const NavLink = ({ href, icon, text }: { href: string, icon: string, text: string }) => {
        const isActive = pathname === href;
        return (
              <Link 
                href={href}
                className={`text-sm font-bold px-3 py-2 rounded-full transition duration-200 flex items-center whitespace-nowrap relative group 
                    ${isActive ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`
                }
            >
                <i className={`bi ${icon} mr-1.5 text-lg`}></i>
                {text}
                <span className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3 h-[3px] rounded-full transition-transform duration-300
                    ${isActive ? 'bg-slate-50' : 'bg-transparent group-hover:bg-gray-700/50'}
                `}></span>
            </Link>
        );
    };

    const MobileLink = ({ href, icon, text, colorClass = "text-slate-400" }: any) => (
        <Link 
            href={href} 
            onClick={() => setIsMobileMenuOpen(false)} 
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 ${pathname === href ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
        >
            <i className={`bi ${icon} text-xl ${colorClass}`}></i>
            <span className="font-bold">{text}</span>
        </Link>
    );

    return (
        <>
            <nav className={`w-full bg-slate-900 text-white shadow-lg border-b border-slate-800 px-2 sm:px-4 py-2 flex items-center justify-between fixed top-0 z-40 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}> 
                
                <div className="flex items-center shrink-0 gap-1 sm:gap-2 xl:gap-4">
                    <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full transition lg:hidden">
                        <i className="bi bi-list text-2xl"></i>
                    </button>
                    
                    <Link className="shrink-0 relative group flex items-center justify-center mr-1 sm:mr-4" href="/">
                        <img 
                            src="/ipds_logo.png" 
                            alt="IPDS Logo" 
                            className="h-8 w-8 sm:h-10 sm:w-10 object-cover rounded-full border-2 border-slate-700 shadow-sm transition-transform duration-300 group-hover:scale-105" 
                        />
                    </Link>
                    
                    <div className="hidden lg:flex items-center space-x-1">
                        <NavLink href="/best-selling" icon=" text-orange-500" text="Best Selling" />
                        <NavLink href="/new-in" icon=" text-blue-400" text="New In" />
                        <NavLink href="/trending" icon=" text-green-400" text="Trending" />
                        {session && <NavLink href="/recommendations" icon=" text-purple-400" text="For You" />}
                        <NavLink href="/price-alerts" icon=" text-yellow-400" text="Alerts" />
                        
                        {(session?.user?.role === "admin" || session?.user?.role === "primary_admin") && (
                            <NavLink href="/admin" icon=" text-red-500" text="Admin Panel" />
                        )}
                    </div>
                </div>

                <div 
                    ref={searchRef}
                    className={`flex grow items-center justify-center mx-1 sm:mx-4 relative ${session ? 'max-w-[850px]' : 'max-w-[95%] lg:max-w-[85%] xl:max-w-[1000px]'}`}
                >
                    <form className="flex grow w-full relative min-w-0" onSubmit={handleSearchSubmit}>
                        <input 
                            type="search" 
                            placeholder="Search..." 
                            value={query} 
                            autoComplete="off" 
                            spellCheck="false" 
                            onFocus={() => setIsSearchFocused(true)}
                            onKeyDown={(e) => {
                                if (e.key === 'Escape') setIsSearchFocused(false); 
                            }}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                onInputChange(e.target.value); 
                            }} 
                            className="w-full pl-3 sm:pl-5 pr-8 sm:pr-14 py-1.5 sm:py-2 text-xs sm:text-base border border-slate-600 rounded-full text-gray-900 bg-slate-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
                        />
                        <button type="submit" className="absolute right-1 top-0.5 bottom-0.5 md:top-1 md:bottom-1 bg-slate-800 hover:bg-slate-900 text-white px-2 sm:px-4 rounded-full flex items-center justify-center">
                            <i className="bi bi-search text-xs sm:text-lg"></i>
                        </button>
                    </form>

                   
                   {isSearchFocused && (history.length > 0 || query.trim() !== "") && (
    <div className="absolute top-full left-0 w-full bg-white mt-2 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                            
                            {query.trim() === "" && history.length > 0 && (
                                <div className="py-2">
                                    <div className="px-4 py-2 flex justify-between items-center border-b border-slate-50">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <i className="bi bi-clock-history"></i> Recent Searches
                                        </span>
                                        <button 
                                            onMouseDown={(e) => {
                                                e.preventDefault(); 
                                                onClearHistory();
                                            }} 
                                            className="text-[10px] font-bold text-red-500 hover:text-red-700 bg-red-50 px-2 py-1 rounded"
                                        >
                                            CLEAR ALL
                                        </button>
                                    </div>
                                    {history.map((item, index) => (
                                        <div 
                                            key={index}
                                            onMouseDown={(e) => { e.preventDefault(); performSearch(item); }}
                                            className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer group transition-colors"
                                        >
                                            <i className="bi bi-search text-slate-300"></i>
                                            <span className="text-sm text-slate-600 font-medium">{item}</span>
                                            <i className="bi bi-arrow-up-left text-slate-200 ml-auto group-hover:text-slate-400"></i>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {query.trim() !== "" && (
                                <div className="py-2">
                                    {suggestions.length > 0 ? (
                                        suggestions.map((item, index) => (
                                            <div 
                                                key={index}
                                                onMouseDown={(e) => { e.preventDefault(); performSearch(item); }}
                                                className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer group transition-colors"
                                            >
                                                
                                                <span className="text-sm text-slate-800 font-bold">{item}</span>
                                                <i className="bi bi-arrow-up-left text-slate-200 ml-auto group-hover:text-slate-400"></i>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-4 py-6 text-center">
                                            <p className="text-xs text-slate-400">Press Enter to search for <span className="font-bold text-slate-700">"{query}"</span></p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-0 sm:gap-2 shrink-0 ml-auto">
                    {/* 🔥 Yahan aapka flag aur currency dropdown component mojood hai 🔥 */}
                    <div className="block scale-75 sm:scale-100 origin-right"> <SettingsDropdown /> </div>
                    
                    {session && (
                        <Link href="/wishlist" className="relative p-1.5 sm:p-2 text-slate-300 hover:text-red-500 transition duration-200 group">
                            <div className="p-1.5 sm:p-2 rounded-full group-hover:bg-slate-800 transition">
                                <i className="bi bi-heart text-xl sm:text-2xl"></i>
                            </div>
                        </Link>
                    )}

                    {session ? (
                        <div className="relative hidden xl:block" ref={dropdownRef}>
                            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 py-1 px-2 rounded-full border border-slate-700 transition duration-200">
                                <div className="w-8 h-8 rounded-full overflow-hidden border border-blue-500/50 bg-blue-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                                    {session.user?.image ? (
                                        <img src={session.user.image} alt="user" className="w-full h-full object-cover" />
                                    ) : (
                                        session.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"
                                    )}
                                </div>
                                <span className="text-sm font-bold text-slate-200">
                                    {session.user?.name ? session.user.name.split(" ")[0] : "User"}
                                </span>
                                <i className={`bi bi-chevron-down text-[10px] text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}></i>
                            </button>
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                                    <div className="px-4 py-2 border-b border-slate-700 mb-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Account</p>
                                    </div>
                                    <Link href="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition">
                                        <i className="bi bi-person"></i> My Profile
                                    </Link>
                                    {/* @ts-ignore */}
                                    {(session?.user?.role === "admin" || session?.user?.role === "primary_admin") && (
                                        <Link href="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-slate-700 transition">
                                            <i className="bi bi-shield-lock"></i> Admin Panel
                                        </Link>
                                    )}
                                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition text-left">
                                        <i className="bi bi-box-arrow-right"></i> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link href="/auth/signin" className="text-sm font-bold text-slate-300 hover:text-white border border-slate-600 hover:border-slate-400 rounded-full px-4 py-1.5 transition duration-200 hidden xl:block">Sign in</Link>
                    )}
                    
                    <Link href="/cart" onClick={handleCartClick} className="relative p-1.5 sm:p-2 text-slate-300 hover:text-white transition duration-200 group">
                        <div className="p-1.5 sm:p-2 rounded-full group-hover:bg-slate-800 transition">
                            <i className="bi bi-cart3 text-xl sm:text-2xl"></i>
                        </div>
                        {cartCount > 0 && <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-slate-900">{cartCount}</span>}
                    </Link>
                </div>
            </nav>

           
            <div className={`fixed top-0 left-0 h-full w-80 bg-slate-900 text-white shadow-2xl z-50 transition-transform duration-300 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:hidden border-r border-slate-800`}>
                <div className="p-4 flex justify-between items-center border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <img src="/ipds_logo.png" className="w-8 h-8 rounded-full border border-slate-700" alt="Logo" />
                        <span className="text-lg font-extrabold text-white tracking-tight">IPDS Menu</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition"> 
                        <i className="bi bi-x-lg text-xl"></i> 
                    </button>
                </div>
                
                <div className="p-4 flex flex-col h-full overflow-y-auto pb-24 scrollbar-hide">
                    {session ? (
                        <div className="bg-slate-800/50 rounded-2xl p-4 mb-6 border border-slate-800">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg border-2 border-slate-700 shadow-lg uppercase">
                                     {session.user?.image ? <img src={session.user.image} className="w-full h-full rounded-full object-cover" /> : session.user?.name?.charAt(0) || "U"}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="font-bold text-white truncate">{session.user?.name || "User"}</p>
                                    <p className="text-xs text-slate-400 truncate">{session.user?.email}</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-2">
                                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-2 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-bold text-slate-300 transition border border-slate-700">
                                    <i className="bi bi-person-fill"></i> Profile
                                </Link>
                                <button onClick={handleLogout} className="flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm font-bold transition border border-red-500/20">
                                    <i className="bi bi-box-arrow-right"></i> Sign Out
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-6 bg-linear-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-center shadow-lg">
                            <h3 className="font-bold text-white mb-1">Welcome to IPDS</h3>
                            <p className="text-xs text-blue-100 mb-4">Sign in to unlock personalized features.</p>
                            <Link href="/auth/signin" onClick={() => setIsMobileMenuOpen(false)} className="block w-full py-2.5 bg-white text-blue-600 rounded-xl font-bold shadow-sm hover:bg-gray-50 transition">
                                Sign In / Register
                            </Link>
                        </div>
                    )}

                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-4 mb-2 mt-2">Discovery</p>
                        <MobileLink href="/" text="Home" colorClass="text-slate-100" />
                        <MobileLink href="/best-selling"  text="Best Selling" colorClass="text-orange-500" />
                        <MobileLink href="/new-in" text="New In" colorClass="text-blue-400" />
                        <MobileLink href="/trending"  text="Trending" colorClass="text-green-400" />
                        {session && <MobileLink href="/recommendations"  text="For You" colorClass="text-purple-400" />}
                        {session && <MobileLink href="/wishlist" text="My Wishlist" colorClass="text-red-500" icon="bi-heart-fill" />}
                        <MobileLink href="/price-alerts"  text="Price Alerts" colorClass="text-yellow-400" />
                        {/* @ts-ignore */}
                        {(session?.user?.role === "admin" || session?.user?.role === "primary_admin") && (
                            <>
                                <div className="my-4 border-t border-slate-800"></div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">Management</p>
                                <MobileLink href="/admin" text="Admin Panel" colorClass="text-red-500" />
                            </>
                        )}
                    </div>
                </div>
            </div>
            
            {isMobileMenuOpen && <div className="fixed inset-0 bg-black/70 z-30 lg:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>}
        </>
    );
};

export default Navbar;