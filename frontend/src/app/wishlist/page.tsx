"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Trash2,
  Heart,
  ShoppingCart,
  ShoppingBag,
  User,
  History,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function WishlistPage() {
  const router = useRouter();

  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/auth/signin");
    },
  });

  const { addToCart } = useCart();
  const { convertPrice } = useCurrency();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewedItems, setViewedItems] = useState<any[]>([]);

  useEffect(() => {
    // @ts-ignore
    const userId = session?.user?.id || session?.user?._id;
    if (userId) {
      const fetchWishlist = async () => {
        try {
          const res = await fetch(`/api/user/wishlist?userId=${userId}`);
          const data = await res.json();
          if (data.success) setWishlistItems(data.products || []);
        } catch (error) {
          console.error("Error", error);
        } finally {
          setLoading(false);
        }
      };
      fetchWishlist();
    } else {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    // @ts-ignore
    const userId = session?.user?.id || session?.user?._id;
    if (userId) {
      const fetchHistory = async () => {
        try {
          const res = await fetch(`/api/user/profile?userId=${userId}`);
          if (res.ok) {
            const data = await res.json();
            if (
              data.success &&
              data.user &&
              Array.isArray(data.user.viewedProducts) &&
              data.user.viewedProducts.length > 0
            ) {
            
              const sortedHistory = [...data.user.viewedProducts].sort(
                (a: any, b: any) => {
                  const timeA = new Date(a.viewedAt || Date.now()).getTime();
                  const timeB = new Date(b.viewedAt || Date.now()).getTime();
                  return timeB - timeA;
                }
              );

           
              setViewedItems(sortedHistory);
            } else {
              setViewedItems([]);
            }
          }
        } catch (error) {
          console.error("History Error", error);
        }
      };
      fetchHistory();
    }
  }, [session]);

  const handleRemove = async (product: any) => {
    // @ts-ignore
    const userId = session?.user?.id || session?.user?._id;
    if (!userId) return;
    
    const newItems = wishlistItems.filter((item) => item._id !== product._id);
    setWishlistItems(newItems);
    
    try {
      await fetch("/api/user/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, product }),
      });
    } catch (error) {
      alert("Failed");
    }
  };

  const getProductLink = (item: any) => {
    if (!item.productId || !item.productId.startsWith("scraped-")) {
      return `/product/details?id=${item.productId || item._id}`;
    }
    const params = new URLSearchParams({
      title: item.title,
      price: item.price.toString(),
      image: item.image,
      source: item.source,
      original_link: item.link,
    });
    return `/product/details?${params.toString()}`;
  };

  if (loading || status === "loading") {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50/50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 min-h-screen bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-red-50 rounded-2xl text-red-500 shadow-sm border border-red-100">
            <Heart size={28} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              My Wishlist
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-1">
              You have{" "}
              <span className="text-indigo-600 font-bold">
                {wishlistItems.length} items
              </span>{" "}
              saved
            </p>
          </div>
        </div>
      </div>

      {!session ? (
        <div className="text-center py-24 bg-slate-50 rounded-4xl border border-slate-200/60 shadow-sm">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
            <User size={32} className="text-slate-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Please Login to View Wishlist
          </h2>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">
            Sign in to save your favorite products.
          </p>
          <Link
            href="/auth/signin"
            className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-md inline-block"
          >
            Login to Account
          </Link>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="text-center py-24 bg-slate-50 rounded-4xl border border-slate-200/60 shadow-sm">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
            <ShoppingBag size={40} className="text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Your wishlist is empty
          </h2>
          <Link
            href="/"
            className="bg-slate-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-600 transition shadow-md inline-block"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((item, index) => (
            <div
              key={index}
              className="group relative bg-white border border-slate-200 rounded-3xl flex flex-col overflow-hidden hover:shadow-2xl transition-all duration-300"
            >
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleRemove(item);
                }}
                className="absolute top-3 right-3 p-2.5 bg-white/90 rounded-full text-slate-400 hover:text-red-500 z-20"
              >
                <Trash2 size={18} />
              </button>
              <Link
                href={getProductLink(item)}
                className="flex-1 flex flex-col"
              >
                <div className="relative h-56 w-full bg-slate-50/50 flex items-center justify-center p-6">
                  <img
  src={item.image || null} 
  alt={item.title || "Product"}
  className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
/>
                  <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 border rounded-lg text-[10px] font-extrabold text-slate-600 uppercase">
                    {item.source}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mb-2">
                    {item.title}
                  </h3>
                </div>
              </Link>
              <div className="px-5 pb-5 mt-auto">
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">
                      Price
                    </p>
                    <p className="text-lg font-black text-slate-900">
                      {item.price ? convertPrice(item.price) : "N/A"}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(
                        {
                          id: item.productId || item._id,
                          name: item.title,
                          price: item.price,
                          image: item.image,
                          source: item.source,
                          link: item.link || "",
                        },
                        1
                      );
                    }}
                    className="p-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center"
                    title="Add to Cart"
                  >
                    <ShoppingCart size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

     
      {session && viewedItems && viewedItems.length > 0 && (
        <div className="mt-24 border-t border-slate-100 pt-16">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shadow-sm border border-indigo-100">
              <History size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Recent Interest
              </h2>
              
            </div>
          </div>

          <div className="flex overflow-x-auto gap-6 pb-6 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {viewedItems.map((historyItem, idx) => (
              <Link
                key={idx}
                href={getProductLink(historyItem)}
              
                className="group w-[260px] md:w-[280px] shrink-0 snap-start flex flex-col"
              >
                <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                  <div className="h-40 bg-slate-50 relative flex items-center justify-center p-4 shrink-0">
                   <img
  src={historyItem.image || null}
  alt={historyItem.title || "Product"}
  className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
/>
                   
                  </div>
                  <div className="p-4 border-t border-slate-50 flex flex-col grow">
                    <p className="text-xs font-bold text-slate-900 line-clamp-2 mb-2 grow">
                      {historyItem.title}
                    </p>
                    <div className="flex justify-between items-end mt-auto pt-2">
                      <p className="text-sm font-black text-slate-900">
                        {historyItem.price
                          ? convertPrice(historyItem.price)
                          : "N/A"}
                      </p>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">
                        {historyItem.source}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}