"use client";

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation'; 
import { useCurrency } from '@/context/CurrencyContext'; 
import { useCart } from '@/context/CartContext'; 
import { useSession } from "next-auth/react"; 
import { Star, Loader2, ExternalLink, User, ThumbsUp, Send, MessageSquare, Heart, RefreshCw, Image as ImageIcon, ArrowRight, Sparkles, CheckCircle2, XCircle } from "lucide-react";
import RelatedProducts from '@/components/RelatedProducts'; 
import Link from 'next/link';


const LiveAIAnalyzer = ({ reviews }: { reviews: any[] }) => {
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState<any>(null);

    const handleAnalyze = async () => {
        if (!reviews || reviews.length === 0) return;
        setLoading(true);
        try {
            const res = await fetch("/api/analyze-live", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reviews: reviews.map((r: any) => r.text || r.body || r.commentText || "") })
            });
            const data = await res.json();
            if (data.success) setAnalysis(data.analysis);
        } catch (err) { console.error(err); } 
        finally { setLoading(false); }
    };

    const scorePercent = analysis ? analysis.score * 10 : 0;
    const aiBarColor = scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 40 ? 'bg-yellow-500' : 'bg-red-500';
    const aiScoreColor = scorePercent >= 70 ? 'text-emerald-500' : scorePercent >= 40 ? 'text-yellow-500' : 'text-red-500';

    return (
        <div className="mt-6 w-full">
            {!analysis ? (
                <button 
                    onClick={handleAnalyze}
                    disabled={loading || !reviews || reviews.length === 0}
                    className={`w-full flex items-center justify-center gap-2 font-bold py-4 px-6 rounded-xl shadow-md transition-all active:scale-95 ${
                        !reviews || reviews.length === 0 
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-2 border-dashed' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                    {loading ? "Analyzing..." : (!reviews || reviews.length === 0) ? "Waiting for Reviews..." : `Generate IPDS Analysis (${reviews.length})`}
                </button>
            ) : (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-in fade-in zoom-in-95 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-slate-50 border border-slate-100 ${aiScoreColor}`}>
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 tracking-tight">Live IPDS Analysis</h3>
                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Real-time Intelligence</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className={`text-2xl font-black ${aiScoreColor}`}>{scorePercent}%</div>
                            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Satisfaction</div>
                        </div>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full mb-6 overflow-hidden">
                        <div className={`h-full ${aiBarColor} transition-all duration-1000 ease-out`} style={{ width: `${scorePercent}%` }}></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <h4 className="flex items-center gap-2 text-[11px] font-black text-emerald-600 uppercase tracking-wider">
                                <CheckCircle2 size={14} strokeWidth={3} /> Top Strengths
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {analysis.pros?.map((p: string, i: number) => (
                                    <span key={i} className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100">{p}</span>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <h4 className="flex items-center gap-2 text-[11px] font-black text-red-500 uppercase tracking-wider">
                                <XCircle size={14} strokeWidth={3} /> Areas for Improvement
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {analysis.cons?.map((c: string, i: number) => (
                                    <span key={i} className="text-[10px] font-bold bg-red-50 text-red-700 px-3 py-1.5 rounded-lg border border-red-100">{c}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setAnalysis(null)} className="mt-6 w-full pt-4 border-t border-slate-50 text-[10px] text-slate-400 hover:text-indigo-600 font-bold uppercase tracking-tighter transition-colors">Re-Analyze</button>
                </div>
            )}
        </div>
    );
};


const AISummaryCard = ({ summary }: { summary: any }) => {
    const pros = summary?.pros || summary?.positive_points || [];
    const cons = summary?.cons || summary?.negative_points || [];
    if (!summary || !summary.overall_score) return null;
    const scoreColor = summary.overall_score >= 70 ? 'text-emerald-500' : summary.overall_score >= 40 ? 'text-yellow-500' : 'text-red-500';
    const barColor = summary.overall_score >= 70 ? 'bg-emerald-500' : summary.overall_score >= 40 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="mb-8 relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-slate-50 border border-slate-100 ${scoreColor}`}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" /><path d="M8.5 8.5v.01" /><path d="M16 15.5v.01" /><path d="M12 12v.01" /><path d="M11 17h2" /></svg>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900">IPDS Analysis</h3>
                        <p className="text-xs text-slate-500">Based on verified reviews</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className={`text-2xl font-black ${scoreColor}`}>{summary.overall_score}%</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Satisfaction</div>
                </div>
            </div>

            <div className="h-2 w-full bg-slate-100 rounded-full mb-6 overflow-hidden">
                <div className={`h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${summary.overall_score}%` }}></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <h4 className="flex items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Pros</h4>
                    <ul className="space-y-1">{pros?.map((p: string, i: number) => <li key={i} className="text-sm text-slate-600 flex gap-2"><span className="text-emerald-500">•</span>{p}</li>)}</ul>
                </div>
                <div className="space-y-2">
                    <h4 className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase tracking-wider"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Cons</h4>
                    <ul className="space-y-1">{cons?.map((p: string, i: number) => <li key={i} className="text-sm text-slate-600 flex gap-2"><span className="text-red-500">•</span>{p}</li>)}</ul>
                </div>
            </div>
        </div>
    );
};

interface ProductDetailProps {
    productId?: string; 
}

const ProductDetailContentBase: React.FC<ProductDetailProps> = ({ productId }) => {
    const searchParams = useSearchParams(); 
    const { data: session } = useSession(); 
    const { convertPrice } = useCurrency();
    const { addToCart } = useCart();
    
   
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mainImage, setMainImage] = useState("");
    const [qty, setQty] = useState(1);
    
    
    const [scrapedReviews, setScrapedReviews] = useState<any[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [debugMsg, setDebugMsg] = useState(""); 

   
    const [comparisonData, setComparisonData] = useState<any[]>([]);
    const [compLoading, setCompLoading] = useState(false);

    
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [showZoom, setShowZoom] = useState(false);
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
    const imgContainerRef = useRef<HTMLDivElement>(null);
    
 
    const [likingId, setLikingId] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [userName, setUserName] = useState<string>("User"); 
    const [userImage, setUserImage] = useState<string>(""); 
    
    const [activeCommentSection, setActiveCommentSection] = useState<string | number | null>(null);
    const [activeReplyInputId, setActiveReplyInputId] = useState<string | number | null>(null); 
    const [replyText, setReplyText] = useState(""); 

    const formatHandle = (name: string) => name || "User";

    
    const uploadToCloudinary = async (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "your_preset_name"); 
        try {
            const res = await fetch(`https://api.cloudinary.com/v1_1/your_cloud_name/image/upload`, {
                method: "POST", body: formData
            });
            const data = await res.json();
            return data.secure_url;
        } catch (e) { return null; }
    };

   
    useEffect(() => {
        // @ts-ignore
        const finalId = session?.user?.id || session?.user?._id;
        const storedUser = localStorage.getItem("user");
        if (!finalId && storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                setUserId(parsed._id || parsed.id);
            } catch (e) {}
        } else { setUserId(finalId || null); }
        setUserName(session?.user?.name || "User");
        setUserImage(session?.user?.image || "");
    }, [session]);

    const executeLiveScraping = async (url: string, source: string) => {
        console.log("🚀 STARTING SCRAPER FOR:", url);
        setReviewsLoading(true);
        setDebugMsg("Fetching...");

        try {
            const res = await fetch('/api/reviews/scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: url, source: source })
            });

            const data = await res.json();
            
            if (data && (Array.isArray(data.reviews) || Array.isArray(data.data))) {
                setScrapedReviews(data.reviews || data.data || []);
                setDebugMsg("Loaded.");
            } else {
                setDebugMsg("No reviews found.");
                setScrapedReviews([]);
            }
        } catch (error) {
            setDebugMsg("Network Error.");
            setScrapedReviews([]);
        } finally {
            setReviewsLoading(false);
        }
    };

    
    const runPriceComparison = async (title: string, price: number, link: string, source: string) => {
        setCompLoading(true);
        try {
            const res = await fetch('/api/product/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    title: title, 
                    price: price, 
                    currentLink: link,      
                    currentSource: source  
                })
            });
            const data = await res.json();
            if (data.success) setComparisonData(data.data || []);
        } catch (e) { 
            console.error("Comparison error", e); 
            setComparisonData([]); 
        } finally { setCompLoading(false); }
    };

   
    const fetchProductFromDB = async (id: string) => {
        if (!id || id === "details") {
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`/api/product/${id}`);
            const data = await res.json();
            if (data.success) {
                setProduct(data.product);
                setMainImage(data.product.image);
                if(data.product.title) {
                    runPriceComparison(
                        data.product.title, 
                        data.product.price, 
                        data.product.link, 
                        data.product.source
                    );
                }
            }
        } catch (error) {
            console.error("Fetch Error:", error);
        } finally { 
            setLoading(false);
        }
    };

    
    useEffect(() => {
        const urlTitle = searchParams.get('title');
        const urlPrice = searchParams.get('price');
        const urlLink = searchParams.get('original_link'); 
        const urlSource = searchParams.get('source');
        const urlImage = searchParams.get('image');
        
        const queryId = searchParams.get('id');

        if (urlTitle) {
            const tempProduct = {
                _id: `scraped-${Date.now()}`,
                title: urlTitle,
                price: parseFloat(urlPrice || "0"),
                image: urlImage || '',
                source: urlSource || 'External Vendor',
                link: urlLink, 
                category: 'Online Search',
                realReviews: [],
                isScraped: true
            };
            setProduct(tempProduct);
            setMainImage(urlImage || "");
            setLoading(false);

            if (urlLink) executeLiveScraping(urlLink, urlSource || "External Vendor");
            
            runPriceComparison(
                urlTitle, 
                parseFloat(urlPrice || "0"), 
                urlLink || "", 
                urlSource || "External Vendor"
            ); 

        } else if (productId && productId !== 'details') {
            fetchProductFromDB(productId);
        } else if (queryId) {
            fetchProductFromDB(queryId);
        } else {
            setLoading(false);
        }
    }, [productId, searchParams]);

   
    useEffect(() => {
        if (product && !product.isScraped && product._id && (!product.realReviews || product.realReviews.length === 0)) {
            const autoFetchDB = async () => {
                if (!product.link) return;
                setReviewsLoading(true);
                try {
                    const res = await fetch("/api/save-reviews", {
                        method: "POST", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ url: product.link, vendor: product.source, productId: product._id })
                    });
                    const data = await res.json();
                    if (data.success) setProduct((prev: any) => ({ ...prev, realReviews: data.reviews || [] }));
                } catch (e) {} finally { setReviewsLoading(false); }
            };
            autoFetchDB();
        }
    }, [product?._id]);

    
    useEffect(() => {
        if (product && product.title && userId && userId !== "null") {
            const trackView = async () => {
                try {
                    await fetch('/api/product/save-view', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            title: product.title,
                            price: product.price,
                            image: product.image,
                            link: product.link || "",
                            source: product.source,
                            userId: userId 
                        })
                    });
                } catch (e) {}
            };
            trackView();
        }
    }, [product, userId]);

   
    const addToCartHandler = () => {
        if(product) addToCart({ id: product._id, name: product.title, price: product.price, image: product.image }, qty);
    };

    const toggleWishlist = async () => {
        if (!userId) return alert("Please login.");
        try {
            const res = await fetch('/api/user/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, product }) });
            const data = await res.json();
            if (data.success) setIsWishlisted(data.isWishlisted);
        } catch (e) {}
    };

    
    const handleLike = async (rId: string) => {
        if (!userId) return alert("Please login to like reviews.");
        if (product?.isScraped) return alert("You cannot like live scraped reviews.");
        
        setLikingId(rId);
        try {
            const res = await fetch("/api/interactions/like", { 
                method: "POST", headers: { "Content-Type": "application/json" }, 
                body: JSON.stringify({ productId: product._id, reviewId: rId, userId }) 
            });
            const data = await res.json();
            if (data.success) {
                setProduct((prev: any) => ({ 
                    ...prev, 
                    realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, likes: data.likes } : r) 
                }));
            }
        } catch (e) {} finally { setLikingId(null); }
    };

    const handleCommentLike = async (rId: string, cId: string) => {
        if (!userId || product?.isScraped) return alert(userId ? "Live reviews cannot be liked." : "Please login.");
        try {
            const res = await fetch("/api/interactions/comment-like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, userId }) });
            const data = await res.json();
            if(data.success) {
                setProduct((prev: any) => ({ 
                    ...prev, 
                    realReviews: prev.realReviews.map((r: any) => r._id === rId ? { 
                        ...r, 
                        userComments: r.userComments.map((c: any) => c._id === cId ? { ...c, likes: data.likes } : c) 
                    } : r) 
                }));
            }
        } catch (e) {}
    };

    const handleReplyLike = async (rId: string, cId: string, rpId: string) => {
        if (!userId || product?.isScraped) return alert(userId ? "Live reviews cannot be liked." : "Please login.");
        try {
            const res = await fetch("/api/interactions/reply-like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, replyId: rpId, userId }) });
            const data = await res.json();
            if(data.success) {
                setProduct((prev: any) => ({ 
                    ...prev, 
                    realReviews: prev.realReviews.map((r: any) => r._id === rId ? { 
                        ...r, 
                        userComments: r.userComments.map((c: any) => { 
                            if (c._id === cId) { 
                                return { ...c, replies: c.replies.map((rp: any) => rp._id === rpId ? { ...rp, likes: data.likes } : rp) }; 
                            } return c; 
                        }) 
                    } : r) 
                }));
            }
        } catch (e) {}
    };

    const handleComment = async (rId: string | null, text: string) => {
        if (!userId) return alert("Please login to comment.");
        if (!text.trim()) return;
        setUploading(true);
        let imageUrls: string[] = [];
        if (selectedImage) {
            const url = await uploadToCloudinary(selectedImage);
            if (url) imageUrls.push(url);
        }
        try {
            const res = await fetch("/api/interactions/comment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentText: text, userId, userName, userImage, commentImages: imageUrls }) });
            const data = await res.json();
            if (data.success) {
                if (!rId) { 
                    setProduct((prev: any) => ({ ...prev, realReviews: [data.newReview, ...(prev.realReviews || [])] }));
                } else { 
                    setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, userComments: [...(r.userComments || []), data.newComment] } : r) }));
                }
                setSelectedImage(null);
            }
        } catch (error) {} finally { setUploading(false); }
    };

    const handleReplySubmit = async (rId: string, cId: string) => {
        if (!replyText.trim() || !userId) return;
        try {
            const res = await fetch("/api/interactions/reply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, replyText, userId, userName, userImage }) });
            const data = await res.json();
            if (data.success) {
                setProduct((prev: any) => ({ 
                    ...prev, 
                    realReviews: prev.realReviews.map((r: any) => { 
                        if (r._id === rId) { 
                            return { ...r, userComments: r.userComments.map((c: any) => c._id === cId ? { ...c, replies: [...(c.replies || []), data.newReply] } : c) }; 
                        } return r; 
                    }) 
                }));
                setReplyText(""); setActiveReplyInputId(null);
            }
        } catch (error) {}
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imgContainerRef.current) return;
        const { left, top, width, height } = imgContainerRef.current.getBoundingClientRect();
        let x = e.pageX - left - window.scrollX; let y = e.pageY - top - window.scrollY;
        if (x < 0) x = 0; if (y < 0) y = 0; if (x > width) x = width; if (y > height) y = height;
        setCursorPos({ x, y });
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" size={40}/></div>;
    if (!product) return <div className="text-center py-20 text-xl font-bold">Product Not Found</div>;

    const displayReviews = product.isScraped ? scrapedReviews : (product.realReviews || []);
    const reviewCount = displayReviews?.length || 0; 

    return (
        <div className="max-w-7xl mx-auto px-4 pt-28 pb-20 font-sans text-slate-900 bg-white relative">
            <nav className="text-sm text-slate-500 mb-6 font-medium">Home &gt; Shop &gt; {product.title}</nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative mb-20">
                <div className="lg:col-span-5 relative"> 
                    {/* 🔥 Main Image Container */}
                    <div ref={imgContainerRef} className="bg-white rounded-xl border border-gray-200 mb-4 relative cursor-crosshair h-[450px] flex items-center justify-center overflow-hidden" onMouseEnter={() => setShowZoom(true)} onMouseLeave={() => setShowZoom(false)} onMouseMove={handleMouseMove}>
                        <img src={mainImage} alt="Product" className="max-h-full max-w-full object-contain p-4" onError={(e) => (e.target as HTMLImageElement).src = '/placeholder.png'} />
                        {showZoom && <div className="absolute bg-blue-500/10 border border-blue-500 pointer-events-none" style={{ left: cursorPos.x - 75, top: cursorPos.y - 75, width: '150px', height: '150px' }} />}
                    </div>

                  
                    {showZoom && (
                        <div 
                            className="absolute top-0 left-[105%] w-[500px] h-[450px] bg-white border border-gray-200 shadow-2xl z-50 rounded-xl hidden lg:block" 
                            style={{ 
                                backgroundImage: `url(${mainImage})`, 
                                backgroundPosition: `${(cursorPos.x / (imgContainerRef.current?.offsetWidth || 1)) * 100}% ${(cursorPos.y / (imgContainerRef.current?.offsetHeight || 1)) * 100}%`, 
                                backgroundSize: '250%', 
                                backgroundRepeat: 'no-repeat' 
                            }}
                        ></div>
                    )}
                </div>
                <div className="lg:col-span-7">
                    <h1 className="text-3xl font-extrabold mb-2 leading-tight">{product.title}</h1>
                    <div className="flex items-center gap-2 mb-6">
                        <div className="flex text-yellow-500 text-sm">{[...Array(5)].map((_, i) => <Star key={i} size={18} fill="currentColor" />)}</div>
                        <span className="text-slate-500 text-sm">({reviewsLoading ? "Fetching..." : `${reviewCount} Verified Reviews`})</span>
                    </div>
                    
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-8">
                        <div className="flex justify-between items-center mb-6">
                            <div className="text-left"><p className="font-bold capitalize text-slate-700">Source: {product.source}</p><p className="text-3xl font-extrabold text-slate-900 mt-1">{convertPrice(product.price)}</p></div>
                            <div className="flex gap-3">
                                <button onClick={addToCartHandler} className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold shadow-lg">Add to Cart</button>
                                <button onClick={toggleWishlist} className={`p-4 rounded-full border transition ${isWishlisted ? 'text-red-500 fill-red-500' : ''}`}><Heart size={24}/></button>
                                {product.link && (<a href={product.link} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 text-white border-2 border-blue-600 px-8 py-4 font-bold rounded-full hover:bg-blue-700 transition shadow-lg flex items-center justify-center gap-2"><ExternalLink size={20} /> Buy on {product.source}</a>)}
                            </div>
                        </div>

                        {comparisonData && comparisonData.length > 0 && (
                            <div className="mt-6 border-t border-slate-200 pt-6">
                                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <ArrowRight size={16} className="text-blue-600" /> Compare Prices
                                </h3>
                                <div className="space-y-3">
                                    {comparisonData.map((item, idx) => (
                                        <Link key={idx} href={`/product/details?id=${item._id}`} className="block">
                                            <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:shadow-md transition cursor-pointer group">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white ${item.source === 'Daraz' ? 'bg-orange-500' : item.source === 'Flipkart' ? 'bg-blue-500' : 'bg-green-600'}`}>
                                                        {item.source ? item.source.charAt(0) : 'S'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition">{item.source}</p>
                                                        <p className="text-[10px] text-slate-500 truncate max-w-[150px]">{item.title}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="font-bold text-sm text-slate-900">{convertPrice(item.price)}</span>
                                                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full group-hover:bg-blue-600 group-hover:text-white transition">
                                                        View Details
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                  
                    <AISummaryCard summary={product.sentimentSummary} />
                    
                  
                    {product.isScraped && (
                        <LiveAIAnalyzer reviews={displayReviews} />
                    )}
                </div>
            </div>

            <div className="mt-20 border-t border-gray-200 pt-10">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-bold text-slate-900">Customer Feedback</h3>
                    {product.isScraped && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 font-mono hidden md:block">{debugMsg}</span>
                            <button onClick={() => executeLiveScraping(product.link, product.source)} className="text-sm flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full hover:bg-gray-200 text-slate-700"><RefreshCw size={16} className={reviewsLoading ? "animate-spin" : ""} /> Retry</button>
                        </div>
                    )}
                </div>
                
                {reviewsLoading && (!displayReviews || displayReviews.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="animate-spin text-slate-400 mb-2" size={32} />
                        <p className="text-slate-500 text-sm font-medium">Fetching live reviews from {product.source}...</p>
                    </div>
                ) : displayReviews && displayReviews.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                        {displayReviews.map((review: any, index: number) => {
                            const rId = review._id || `idx-${index}`;
                            const isOpen = activeCommentSection === rId;
                            return (
                                <div key={rId} className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col shadow-sm hover:shadow-md transition-all h-fit">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold uppercase">{review.author?.charAt(0) || "U"}</div>
                                        <div className="flex-1 font-bold text-sm">{review.author || "User"}</div>
                                    </div>
                                    <p className="text-slate-600 text-sm grow italic">"{review.text || review.commentText}"</p>
                                    
                                    {review.images && review.images.length > 0 && (
                                        <div className="flex gap-2 mt-3 mb-3 overflow-x-auto pb-2">
                                            {review.images.map((img: string, i: number) => (
                                                <img key={i} src={img} alt="Review" className="w-20 h-20 object-cover rounded-lg border border-gray-200" />
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center gap-6 border-t pt-4 mt-auto text-slate-500">
                                        <button onClick={() => handleLike(rId)} className={`flex items-center gap-1.5 text-xs font-bold ${review.likes?.includes(userId) ? 'text-blue-600' : ''}`}><ThumbsUp size={16}/> Helpful {review.likes?.length || 0}</button>
                                        <button onClick={() => !product.isScraped && setActiveCommentSection(isOpen ? null : rId)} className={`flex items-center gap-1.5 text-xs font-bold hover:text-blue-600 ${product.isScraped ? 'opacity-50 cursor-not-allowed' : ''}`}><MessageSquare size={16}/> comment</button>
                                    </div>
                                    
                                    {isOpen && !product.isScraped && (
                                        <div className="mt-4 animate-in fade-in slide-in-from-top-1">
                                            <div className="max-h-[300px] overflow-y-auto space-y-4 mb-4 pr-1 custom-scrollbar">
                                                {review.userComments?.map((c: any, i: number) => {
                                                    const cId = c._id || `c-${i}`;
                                                    const isReplying = activeReplyInputId === cId;
                                                    return (
                                                        <div key={cId} className="group">
                                                            <div className="flex gap-3">
                                                                <div className="shrink-0 mt-1">{c.userImage ? <img src={c.userImage} className="w-8 h-8 rounded-full object-cover ring-1 ring-gray-100"/> : <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"><User size={14}/></div>}</div>
                                                                <div className="flex-1">
                                                                    <div className="bg-gray-50 rounded-2xl rounded-tl-none px-4 py-3">
                                                                        <span className="font-bold text-slate-900 text-xs block">{formatHandle(c.userName)}</span>
                                                                        <p className="text-slate-700 text-sm leading-snug">{c.commentText || c.text}</p>
                                                                        {c.commentImages?.length > 0 && (
                                                                            <img src={c.commentImages[0]} alt="Comment" className="mt-2 w-24 h-24 object-cover rounded-lg border" />
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-4 mt-1 pl-2">
                                                                        <button onClick={() => handleCommentLike(rId, cId)} className={`text-[10px] font-bold ${c.likes?.includes(userId) ? 'text-blue-600' : 'text-slate-500'}`}>Like {c.likes?.length || 0}</button>
                                                                        <button onClick={() => { setActiveReplyInputId(isReplying ? null : cId); setReplyText(""); }} className="text-[10px] font-bold text-slate-500 hover:text-blue-600">Reply</button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {isReplying && (
                                                                <div className="mt-2 pl-11 flex gap-2">
                                                                    <input autoFocus type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write reply..." className="w-full text-xs border rounded-full px-3 py-1 outline-none focus:border-blue-400" onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(rId, cId)} />
                                                                    <button onClick={() => handleReplySubmit(rId, cId)} className="bg-blue-600 text-white p-1.5 rounded-full"><Send size={10}/></button>
                                                                </div>
                                                            )}
                                                            {c.replies?.map((rp: any, j: number) => (
                                                                <div key={rp._id || `rp-${j}`} className="ml-11 mt-2 pl-3 border-l-2 border-slate-100 flex flex-col gap-2">
                                                                    <div className="flex items-start gap-2">
                                                                        <div className="shrink-0">{rp.userImage ? <img src={rp.userImage} className="w-6 h-6 rounded-full object-cover"/> : <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400"><User size={12}/></div>}</div>
                                                                        <div className="flex-1">
                                                                            <div className="bg-white border border-gray-100 p-2 rounded-xl rounded-tl-none shadow-xs">
                                                                                <span className="font-bold text-blue-600 text-[10px] mr-1">{rp.userName}</span>
                                                                                <span className="text-slate-600 text-sm">{rp.text}</span>
                                                                            </div>
                                                                            <div className="flex gap-3 mt-1 pl-1">
                                                                                <button onClick={() => handleReplyLike(rId, cId, rp._id)} className={`text-[9px] font-bold ${rp.likes?.includes(userId) ? 'text-blue-600' : 'text-slate-400'}`}>Like {rp.likes?.length || 0}</button>
                                                                                <button onClick={() => { setActiveReplyInputId(activeReplyInputId === rp._id ? null : rp._id); setReplyText(""); }} className="text-[9px] font-bold text-slate-400 hover:text-blue-600">Reply</button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {activeReplyInputId === rp._id && (
                                                                        <div className="flex gap-2 w-full mt-1">
                                                                            <input autoFocus type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write reply..." className="w-full text-xs border rounded-full px-3 py-1 outline-none focus:border-blue-400" onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(rId, cId)} />
                                                                            <button onClick={() => handleReplySubmit(rId, cId)} className="bg-blue-600 text-white p-1.5 rounded-full"><Send size={10}/></button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <div className="relative mt-4 flex items-center gap-2">
                                                <input type="text" placeholder="Add a comment..." className="w-full text-xs bg-slate-100 rounded-full px-4 py-2" onKeyDown={(e: any) => { if(e.key === 'Enter') { handleComment(rId, e.target.value); e.target.value = ""; } }} />
                                                <label className="absolute right-3 top-2.5 cursor-pointer text-slate-400 hover:text-blue-500 transition"><ImageIcon size={16}/><input type="file" className="hidden" onChange={(e) => setSelectedImage(e.target.files?.[0] || null)} /></label>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100 text-center"><p className="text-yellow-800 font-medium">No reviews found.</p></div>
                )}

                {!product.isScraped && (
                    <div className="mt-16 bg-slate-50 p-8 rounded-3xl border border-slate-200 max-w-4xl text-left shadow-sm">
                        <h4 className="text-lg font-bold mb-4 text-slate-800">Customer Feedback</h4>
                        <div className="flex items-center gap-3">
                            <div className="relative flex-1">
                                <input disabled={uploading} className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 pr-14 text-sm outline-none shadow-inner" placeholder={uploading ? "Uploading..." : "Share your experience..."} onKeyDown={(e: any) => { if(e.key === 'Enter' && productId) { handleComment(null, e.target.value); e.target.value = ""; } }} />
                                <label className="absolute right-4 top-4 cursor-pointer text-slate-400 hover:text-blue-500"><ImageIcon size={22}/><input type="file" className="hidden" accept="image/*" onChange={(e) => setSelectedImage(e.target.files?.[0] || null)} /></label>
                            </div>
                            <button disabled={uploading} onClick={() => { const input = document.querySelector('input[placeholder*="experience"]') as HTMLInputElement; if(input) handleComment(null, input.value); }} className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg shrink-0 group transition hover:bg-blue-600">{uploading ? <Loader2 className="animate-spin" size={20}/> : <Send size={20}/>}</button>
                        </div>
                        {selectedImage && <div className="mt-2 text-xs text-blue-600 flex items-center gap-1"><ImageIcon size={12}/> {selectedImage.name}</div>}
                    </div>
                )}
            </div>
            <RelatedProducts currentProduct={product} />
        </div>
    );
}; 


export default function ProductDetailContent(props: ProductDetailProps) {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40}/></div>}>
            <ProductDetailContentBase {...props} />
        </Suspense>
    );
}