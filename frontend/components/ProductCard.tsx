"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link'; 
import { useCart } from '@/context/CartContext'; 
import { useCurrency } from '@/context/CurrencyContext'; 
import { Heart, Star } from 'lucide-react'; 
import { useSession } from "next-auth/react"; 
import { useRouter } from 'next/navigation';


let cachedWishlist: any[] | null = null;
let activeWishlistRequest: Promise<any> | null = null;
let lastFetchTime = 0;

const ProductCard = ({ product }: { product: any }) => {
    const router = useRouter();
    const { addToCart } = useCart(); 
    const { convertPrice } = useCurrency();
 
    const { data: session, status } = useSession(); 
    
    const [isWishlisted, setIsWishlisted] = useState(false);

    
    useEffect(() => {
        const checkStatus = async () => {
            const userId = session?.user?.id || (session?.user as any)?._id;
            if (!userId || !product) return;

            try {
                let wishlistData = [];

                if (!cachedWishlist || Date.now() - lastFetchTime > 10000) {
                    if (!activeWishlistRequest) {
                        activeWishlistRequest = fetch(`/api/user/wishlist?userId=${userId}`).then(res => res.json());
                    }
                    
                    const data = await activeWishlistRequest;
                    
                    if (data.success) {
                        cachedWishlist = data.products;
                        lastFetchTime = Date.now();
                    }
                    activeWishlistRequest = null; 
                }

                wishlistData = cachedWishlist || [];

                const exists = wishlistData.some((item: any) => 
                    (item.productId === (product._id || product.id)) || 
                    (item.link && product.link && item.link === product.link)
                );
                setIsWishlisted(exists);
                
            } catch (e) { 
                console.error("Wishlist check error", e);
                activeWishlistRequest = null;
            }
        };
        checkStatus();
    }, [product, session]); 
    
    const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    
    if (status === "loading") return; 

    
    if (status === "unauthenticated") {
        router.push("/auth/signin");
        return;
    }
    
    const userId = session?.user?.id || (session?.user as any)?._id;

    if (!userId) return;

    try {
        setIsWishlisted(!isWishlisted);

        const res = await fetch('/api/user/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, product })
        });
        const data = await res.json();
        
        if (data.success) {
            // @ts-ignore
            cachedWishlist = null; 
        } else {
            setIsWishlisted(isWishlisted);
        }
    } catch (e) { 
        console.error("Wishlist error", e);
        setIsWishlisted(isWishlisted); 
    }
};

    if (!product) return null;

    const title = product?.title || product?.name || "Untitled Product";
    const description = product?.description || `Best selling item from ${product?.source || "Global Store"}`;
    const image = product?.image || product?.imageUrl || "/placeholder.png"; 
    
    const price = typeof product?.price === 'string' 
                  ? parseFloat(product.price.replace(/,/g, '').replace('Rs.', '').trim()) 
                  : product?.price || 0;
    
    const source = product?.source || product?.vendor || "Unknown";
    const rating = product?.rating || product?.avgRating || 4.5; 
    
    const productId = product._id || product.id;
    const internalLink = (product.link && product.link.includes('/product/details')) 
        ? product.link 
        : `/product/details?id=${productId}`; 

const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (status === "loading") return; 

 
    if (status === "unauthenticated") {
        router.push("/auth/signin"); 
        return;
    }

    if (!price) {
        alert('Cannot add to cart: Price unavailable.');
        return;
    }
    
    const itemToAdd = { 
        id: String(productId), 
        name: String(title), 
        price: Number(price), 
        image: String(image),
        source: String(source),
        link: String(product?.link || "")
    };
    
    addToCart(itemToAdd, 1);
};

    return (
        <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col relative">
            
            <button 
                onClick={handleWishlist}
                className={`absolute top-3 right-3 z-20 p-2 rounded-full shadow-md transition-all duration-300 ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-400 hover:text-red-500 backdrop-blur-sm'}`}
            >
                <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
            </button>

            <Link 
                href={internalLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="grow flex flex-col cursor-pointer"
            >
                <div className="p-6 relative overflow-hidden bg-slate-50">
                    <img 
                        src={image} 
                        alt={title} 
                        className="w-full h-40 object-contain mx-auto mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/300?text=No+Image" }}
                    />
                </div>

                <div className="px-5 pt-4 grow">
                    <h3 className="text-lg font-bold text-slate-900 line-clamp-2 group-hover:text-blue-700 transition-colors" title={title}>
                        {title}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-2 mt-1">
                        {description}
                    </p>

                    <div className="flex items-center gap-1 mt-3">
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-md border border-yellow-100">
                            <Star size={12} className="text-yellow-500 fill-yellow-500" />
                            <span className="text-xs font-bold text-yellow-700">{Number(rating).toFixed(1)}</span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium ml-auto capitalize">
                            via {source}
                        </span>
                    </div>
                </div>
            </Link>

            <div className="px-5 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between mt-auto bg-white relative z-10">
                <div>
                    {price > 0 ? (
                        <>
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Best Price</p>
                            <p className="text-xl font-extrabold text-slate-900">{convertPrice(price)}</p>
                        </>
                    ) : (
                        <p className="text-sm font-bold text-slate-400">Unavailable</p>
                    )}
                </div>

                <button 
                    onClick={handleAddToCart}
                    className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-900 text-white hover:bg-blue-600 transition shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
                    disabled={price === 0} 
                    title="Add to Cart"
                >
                    <i className="bi bi-cart-plus text-xl"></i>
                </button>
            </div>
        </div>
    );
};

export default ProductCard;