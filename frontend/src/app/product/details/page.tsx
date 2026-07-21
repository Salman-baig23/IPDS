"use client";

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation'; 
import { useCurrency } from '@/context/CurrencyContext'; 
import { useCart } from '@/context/CartContext'; 
import { useChat } from '@/context/ChatContext'; 
import { useSession } from "next-auth/react"; 
import { Star, Loader2, ExternalLink, User, ThumbsUp, Send, MessageSquare, Heart, RefreshCw, Image as ImageIcon, ArrowRight, Sparkles, CheckCircle2, XCircle, Tag } from "lucide-react";
import RelatedProducts from '@/components/RelatedProducts'; 
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const LiveAIAnalyzer = ({ reviews, productId, isScrapedProduct, onComplete }: { 
    reviews: any[]; 
    isScraping: boolean; 
    productId?: string; 
    isScrapedProduct?: boolean; 
    onComplete?: (summary: any) => void 
}) => {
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
            
            if (data.success) {
              
                const rawSummary = data.summary || {}; 
                const normalizedSummary = {
                    summary_text: rawSummary.summary_text || "Analysis complete.",
                    overall_score: rawSummary.overall_score !== undefined ? rawSummary.overall_score : 0
                };

              
                setAnalysis(normalizedSummary);
                
              
                if (productId && !isScrapedProduct) {
                    await fetch('/api/product/save-summary', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ productId, summary: normalizedSummary })
                    });
                    if (onComplete) onComplete(normalizedSummary);
                }
            }
        } catch (err) { 
            console.error("Frontend Error:", err); 
        } finally { 
            setLoading(false); 
        }
    };

    const scorePercent = analysis?.overall_score || 0;
    const aiScoreColor = scorePercent >= 70 ? 'text-emerald-500' : scorePercent >= 40 ? 'text-yellow-500' : 'text-red-500';
    const aiBarColor = scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 40 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="mt-6 w-full">
            {!analysis ? (
                reviews && reviews.length > 0 && (
                    <button 
                        onClick={handleAnalyze} 
                        disabled={loading} 
                        className="w-full flex items-center justify-center gap-2 font-bold py-4 px-6 rounded-xl shadow-md bg-indigo-600 text-white hover:bg-indigo-700 transition-all active:scale-95"
                    >
                        {loading && <Loader2 className="animate-spin" size={20} />}
                        {loading ? "Analyzing..." : "Generate IPDS Analysis"}
                    </button>
                )
            ) : (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-in fade-in zoom-in-95 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-slate-50 border border-slate-100 ${aiScoreColor}`}>
                                <Sparkles size={20} />
                            </div>
                            <h3 className="font-bold text-slate-900 ">Live IPDS Analysis</h3>
                        </div>
                        <div className="text-right">
                            <div className={`text-2xl font-black ${aiScoreColor}`}>{scorePercent}%</div>
                            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Satisfaction</div>
                        </div>
                    </div>

                    <div className="h-2 w-full bg-slate-100 rounded-full mb-6 overflow-hidden">
                        <div className={`h-full ${aiBarColor} transition-all duration-1000 ease-out`} style={{ width: `${scorePercent}%` }}></div>
                    </div>

                    {analysis.summary_text && (
                        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 mb-2">
                            <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                <span className="font-bold text-indigo-600 mr-2">AI Summary:</span> 
                                {analysis.summary_text}
                            </p>
                        </div>
                    )}

                    <button 
                        onClick={() => setAnalysis(null)} 
                        className="mt-6 w-full pt-4 border-t border-slate-50 text-[10px] text-slate-400 hover:text-indigo-600 font-bold uppercase tracking-tighter transition-colors"
                    >
                        Reset Analysis
                    </button>
                </div>
            )}
        </div>
    );
};


const AISummaryCard = ({ summary }: { summary: any }) => {
    if (!summary) return null;

    const summaryText = summary.summary_text || summary.text || summary.summary;
    const score = summary.overall_score !== undefined ? summary.overall_score : (summary.score ? summary.score : 0);

    if (!score && !summaryText) return null;

    const scoreColor = score >= 70 ? 'text-emerald-500' : score >= 40 ? 'text-yellow-500' : 'text-red-500';
    const barColor = score >= 70 ? 'bg-emerald-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="mb-8 relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-slate-50 border border-slate-100 ${scoreColor}`}>
                       
                    </div>
                    <h3 className="font-bold text-slate-900">IPDS Analysis</h3>
                </div>
                <div className="text-right">
                    <div className={`text-2xl font-black ${scoreColor}`}>{score}%</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Satisfaction</div>
                </div>
            </div>

            <div className="h-2 w-full bg-slate-100 rounded-full mb-6 overflow-hidden">
                <div className={`h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${score}%` }}></div>
            </div>

            {summaryText && (
                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">
                        <span className="font-bold text-blue-700 mr-2">AI Summary:</span> 
                        {summaryText}
                    </p>
                </div>
            )}
        </div>
    );
};

export { LiveAIAnalyzer, AISummaryCard };
interface ProductDetailProps {
    productId?: string; 
}

const ProductDetailContent: React.FC<ProductDetailProps> = ({ productId }) => {
    const searchParams = useSearchParams(); 
   const { data: session, status } = useSession();
    const { convertPrice } = useCurrency();
    const { addToCart } = useCart();
    const router = useRouter();
    const { setProductContext } = useChat();
    
    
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
    const [selectedImages, setSelectedImages] = useState<{[key: string]: File | null}>({});
    const [uploadingBox, setUploadingBox] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false); 
    const [showZoom, setShowZoom] = useState(false);
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
    const imgContainerRef = useRef<HTMLDivElement>(null);
    
   
    const [likingId, setLikingId] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [userName, setUserName] = useState<string>("User"); 
    const [userImage, setUserImage] = useState<string>(""); 
    
    const [activeCommentSection, setActiveCommentSection] = useState<string | number | null>(null);
    const [showRepliesFor, setShowRepliesFor] = useState<string | null>(null);
    const [activeReplyInputId, setActiveReplyInputId] = useState<string | number | null>(null); 
    const [replyText, setReplyText] = useState(""); 

    const [aiRecs, setAiRecs] = useState<any[]>([]);
    const [aiLoading, setAiLoading] = useState(false);

    const formatHandle = (name: string) => name || "User";

    
    const uploadToCloudinary = async (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "ipds_unsigned"); 
        try {
            const res = await fetch(`https://api.cloudinary.com/v1_1/dy2ky1ie1/image/upload`, {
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

   
    useEffect(() => {
        const checkStatus = async () => {
            const currentUserId = session?.user?.id || (session?.user as any)?._id;
            if (currentUserId && product) {
                try {
                    const res = await fetch(`/api/user/wishlist?userId=${currentUserId}`);
                    const data = await res.json();
                    if (data.success && data.products) {
                        const urlId = searchParams.get('id');
                        const exists = data.products.some((item: any) => 
                            (item.productId === (product._id || product.id || urlId)) || 
                            (item.link && product.link && item.link === product.link)
                        );
                        setIsWishlisted(exists);
                    }
                } catch (e) { console.error("Wishlist check error", e); }
            }
        };
        checkStatus();
    }, [product, session, searchParams]);

    
    const executeLiveScraping = async (url: string, source: string) => {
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
        } finally { setReviewsLoading(false); }
    };

    
    const runPriceComparison = async (title: string, price: number, link: string, source: string) => {
        setCompLoading(true);
        try {
            const res = await fetch('/api/product/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: title, price: price, currentLink: link, currentSource: source })
            });
            const data = await res.json();
            if (data.success) setComparisonData(data.data || []);
        } catch (e) { setComparisonData([]); } finally { setCompLoading(false); }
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
                    runPriceComparison(data.product.title, data.product.price, data.product.link, data.product.source);
                }
            }
        } catch (error) { console.error("Fetch Error:", error); } finally { setLoading(false); }
    };

 
    useEffect(() => {
        const queryId = searchParams.get('id');
        const urlTitle = searchParams.get('title');

        if (product && (product._id === queryId || product.id === queryId)) {
            return; 
        }

        setLoading(true);

        const urlPrice = searchParams.get('price');
        const urlLink = searchParams.get('original_link'); 
        const urlSource = searchParams.get('source');
        const urlImage = searchParams.get('image');

        if (urlTitle) {
            const tempProduct = {
                _id: `scraped-${urlTitle.substring(0, 15).replace(/\s+/g, '-')}`, 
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
            runPriceComparison(urlTitle, parseFloat(urlPrice || "0"), urlLink || "", urlSource || "External Vendor"); 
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
                        body: JSON.stringify({ title: product.title, price: product.price, image: product.image, link: product.link || "", source: product.source, userId: userId })
                    });
                } catch (e) {}
            };
            trackView();
        }
    }, [product, userId]);

   
    useEffect(() => {
        const pId = product?._id || productId;
        if (pId && pId !== "details" && !pId.toString().includes('scraped-') && userId && userId !== "null") {
            const fetchAIPredictions = async () => {
                setAiLoading(true);
                try {
                    await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, productId: pId, actionType: 'view' }) });
                    const res = await fetch('http://127.0.0.1:5000/api/for-your', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: pId }) });
                    const data = await res.json();
                    if (data.success && data.recommendations && data.recommendations.length > 0) {
                        const productsRes = await fetch(`/api/products/bulk?ids=${data.recommendations.join(',')}`);
                        const productsData = await productsRes.json();
                        if (productsData.success) setAiRecs(productsData.products);
                    }
                } catch (e) { console.log("AI Recommendations not available right now."); } finally { setAiLoading(false); }
            };
            fetchAIPredictions();
        }
    }, [product?._id, productId, userId]);

   
    useEffect(() => {
        if (product && product.title) {
            const summary = product.sentimentSummary || {};
            const score = summary.overall_score || "";
            const compText = comparisonData && comparisonData.length > 0 ? comparisonData.map((c: any) => `${c.source} par: ${c.title}`).join(" | ") : "No alternatives";
          setProductContext({ title: product.title, price: product.price || "N/A", ratingScore: score, aiSummary: summary.summary_text || "", comparisons: compText } as any);
        }
        return () => setProductContext(null);
    }, [product, comparisonData, setProductContext]); 

    useEffect(() => {
    const syncProduct = async () => {
        if (product && product.isScraped && !product._id.toString().includes('real-')) {
            try {
                const res = await fetch('/api/product/save-scraped', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productData: product })
                });
                const data = await res.json();
                if (data.success) {
                   
                    setProduct((prev: any) => ({ ...prev, _id: data.productId, isScraped: false }));
                    console.log("Product Synced to DB Successfully!");
                }
            } catch (e) { console.error("Sync Error:", e); }
        }
    };
    if (product && product.isScraped) syncProduct();
}, [product?.title]);

   
    const addToCartHandler = () => {
        if (status === "loading") return;
        if (status === "unauthenticated") { router.push("/auth/signin"); return; }
        if (product) { addToCart({ id: product._id, name: product.title, price: product.price, image: product.image, source: product.source, link: product.link || "" }, qty); }
    }
  
    const toggleWishlist = async (e?: React.MouseEvent) => { 
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (status === "loading") return;
        if (status === "unauthenticated") { router.push("/auth/signin"); return; }
        const currentUserId = session?.user?.id || (session?.user as any)?._id;
        if (!currentUserId) return;
        const previousState = isWishlisted;
        setIsWishlisted(!previousState); 
        try { 
            const res = await fetch('/api/user/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUserId, product }) }); 
            const data = await res.json(); 
            if (!data.success) setIsWishlisted(previousState); 
        } catch (err) { setIsWishlisted(previousState); } 
    };

   
    const handleLike = async (rId: string) => {
        if (!userId) return alert("Please login to like reviews.");
        setLikingId(rId);
        try {
            const res = await fetch("/api/interactions/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, userId , productData: product }) });
            const data = await res.json();
            if (data.success) {
                setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, likes: data.likes } : r) }));
            }
        } catch (e) {} finally { setLikingId(null); }
    };

    const handleCommentLike = async (rId: string, cId: string) => {
        if (!userId) return alert("Please login.");
        try {
            const res = await fetch("/api/interactions/comment-like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, userId }) });
            const data = await res.json();
            if(data.success) {
                setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, userComments: r.userComments.map((c: any) => c._id === cId ? { ...c, likes: data.likes } : c) } : r) }));
            }
        } catch (e) {}
    };

    const handleReplyLike = async (rId: string, cId: string, rpId: string) => {
        if (!userId) return alert("Please login.");
        try {
            const res = await fetch("/api/interactions/reply-like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, replyId: rpId, userId }) });
            const data = await res.json();
            if(data.success) {
                setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, userComments: r.userComments.map((c: any) => { if (c._id === cId) { return { ...c, replies: c.replies.map((rp: any) => rp._id === rpId ? { ...rp, likes: data.likes } : rp) }; } return c; }) } : r) }));
            }
        } catch (e) {}
    };

    const handleComment = async (rId: string | null, text: string) => {
        if (!userId) return alert("Please login to comment.");
        const boxId = rId || "main";
        const fileToUpload = selectedImages[boxId];
        if (!text.trim() && !fileToUpload) return;
        setUploadingBox(boxId);
        let imageUrls: string[] = [];
        if (fileToUpload) { const url = await uploadToCloudinary(fileToUpload); if (url) imageUrls.push(url); }
        try {
            const res = await fetch("/api/interactions/comment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product?._id, reviewId: rId, commentText: text.trim() || "", userId, userName, userImage, commentImages: imageUrls , productData: product }) });
            const data = await res.json();
            if (data.success) {
                if (!rId) { setProduct((prev: any) => ({ ...prev, realReviews: [data.newReview, ...(prev.realReviews || [])] })); } 
                else { setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => r._id === rId ? { ...r, userComments: [...(r.userComments || []), data.newComment] } : r) })); }
                setSelectedImages(prev => ({ ...prev, [boxId]: null }));
            }
        } catch (error) {} finally { setUploadingBox(null); }
    };

    const handleReplySubmit = async (rId: string, cId: string) => {
        if (!replyText.trim() || !userId) return;
        try {
            const res = await fetch("/api/interactions/reply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product._id, reviewId: rId, commentId: cId, replyText, userId, userName, userImage }) });
            const data = await res.json();
            if (data.success) {
                setProduct((prev: any) => ({ ...prev, realReviews: prev.realReviews.map((r: any) => { if (r._id === rId) { return { ...r, userComments: r.userComments.map((c: any) => c._id === cId ? { ...c, replies: [...(c.replies || []), data.newReply] } : c) }; } return r; }) }));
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
    const isDiscounted = product.originalPrice && product.originalPrice > product.price;
    const discountPercentage = isDiscounted ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

    return (
        <div className="max-w-7xl mx-auto px-4 pt-28 pb-20 font-sans text-slate-900 bg-white relative">
            <nav className="text-sm text-slate-500 mb-6 font-medium">Home &gt; Shop &gt; {product.title}</nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative mb-20">
                <div className="lg:col-span-5 relative"> 
                    <div ref={imgContainerRef} className="bg-white rounded-xl border border-gray-200 mb-4 relative cursor-crosshair h-[450px] flex items-center justify-center overflow-hidden" onMouseEnter={() => setShowZoom(true)} onMouseLeave={() => setShowZoom(false)} onMouseMove={handleMouseMove}>
                        <img src={mainImage} alt="Product" className="max-h-full max-w-full object-contain p-4" onError={(e) => (e.target as HTMLImageElement).src = '/placeholder.png'} />
                        {showZoom && <div className="absolute bg-blue-500/10 border border-blue-500 pointer-events-none" style={{ left: cursorPos.x - 75, top: cursorPos.y - 75, width: '150px', height: '150px' }} />}
                        {isDiscounted && <div className="absolute top-4 right-4 bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg z-10 animate-pulse"><Tag size={12} /> {discountPercentage}% OFF</div>}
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
                            <div className="text-left">
                                <p className="font-bold capitalize text-slate-700">Source: {product.source}</p>
                                {isDiscounted ? (
                                    <div className="flex items-end gap-3 mt-1">
                                        <p className="text-4xl font-extrabold text-red-600 tracking-tighter">{convertPrice(product.price)}</p>
                                        <div className="mb-1"><p className="text-lg text-slate-400 line-through font-bold">{convertPrice(product.originalPrice)}</p></div>
                                    </div>
                                ) : ( <p className="text-3xl font-extrabold text-slate-900 mt-1">{convertPrice(product.price)}</p> )}
                            </div>

                            <div className="flex gap-3">
                                <button onClick={addToCartHandler} className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold shadow-lg">Add to Cart</button>
                                <button onClick={toggleWishlist} className={`p-4 rounded-full border transition-all duration-300 shadow-sm ${isWishlisted ? 'bg-red-50 text-red-500 border-red-200 fill-red-500' : 'bg-white text-slate-400 border-slate-200 hover:text-red-500 hover:border-red-200'}`}><Heart size={24} fill={isWishlisted ? "currentColor" : "none"} /></button>
                                {product.link && (<a href={product.link} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 text-white border-2 border-blue-600 px-8 py-4 font-bold rounded-full hover:bg-blue-700 transition shadow-lg flex items-center justify-center gap-2"><ExternalLink size={20} /> Buy on {product.source}</a>)}
                            </div>
                        </div>

                        {comparisonData && comparisonData.length > 0 && (
                            <div className="mt-6 border-t border-slate-200 pt-6">
                                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><ArrowRight size={16} className="text-blue-600" /> Compare Prices</h3>
                                <div className="space-y-3">
                                    {comparisonData.map((item, idx) => (
                                        <Link key={idx} href={`/product/details?id=${item._id}`} className="block">
                                            <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:shadow-md transition cursor-pointer group">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white ${item.source === 'Daraz' ? 'bg-orange-500' : 'bg-blue-500'}`}>{item.source ? item.source.charAt(0) : 'S'}</div>
                                                    <div><p className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition">{item.source}</p><p className="text-[10px] text-slate-500 truncate max-w-[150px]">{item.title}</p></div>
                                                </div>
                                                <div className="flex items-center gap-3"><span className="font-bold text-sm text-slate-900">{convertPrice(item.price)}</span><span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full group-hover:bg-blue-600 group-hover:text-white transition">View Details</span></div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <AISummaryCard summary={product.sentimentSummary} />
                    
                    {(product.isScraped || (!product.sentimentSummary?.summary_text && !product.sentimentSummary?.text && !product.sentimentSummary?.summary)) && (
                        <LiveAIAnalyzer 
                            reviews={displayReviews} 
                            isScraping={reviewsLoading} 
                            productId={product._id} 
                            isScrapedProduct={product.isScraped}
                            onComplete={(newSummary) => {
                                setProduct((prev: any) => ({ ...prev, sentimentSummary: newSummary }));
                            }}
                        />
                    )}
                </div>
            </div>

            {aiRecs.length > 0 && (
                <div className="mt-20 border-t border-slate-100 pt-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Sparkles size={24} /></div>
                        <div><h3 className="text-2xl font-black text-slate-900 tracking-tight">Suggested for You</h3><p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Personalized Recommendations</p></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {aiRecs.map((item: any) => (
                            <Link key={item._id} href={`/product/details?id=${item._id}`} className="group">
                                <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
                                    <div className="h-40 bg-slate-50 relative flex items-center justify-center p-4">
                                        <img src={item.image} alt={item.title} className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500" />
                                    </div>
                                    <div className="p-4"><p className="text-xs font-bold text-slate-900 line-clamp-1 mb-1">{item.title}</p><p className="text-sm font-black text-indigo-600">{convertPrice(item.price)}</p></div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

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
                    <div className="flex flex-col items-center justify-center py-12"><Loader2 className="animate-spin text-slate-400 mb-2" size={32} /><p className="text-slate-500 text-sm font-medium">Fetching live reviews...</p></div>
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
                                   {(review.text || review.commentText) && (
                                    <p className="text-slate-600 text-sm grow italic mb-2">
                                        "{review.text || review.commentText}"
                                    </p>
                                    )}
                                    
                                    {review.images && review.images.length > 0 && (
                                        <div className="flex gap-2 mt-3 mb-3 overflow-x-auto pb-2">
                                            {review.images.map((img: string, i: number) => (
                                                <img key={i} src={img} alt="Review" className="w-20 h-20 object-cover rounded-lg border border-gray-200" />
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center gap-6 border-t pt-4 mt-auto text-slate-500">
                                        <button onClick={() => handleLike(rId)} className={`flex items-center gap-1.5 text-xs font-bold ${review.likes?.includes(userId) ? 'text-blue-600' : ''}`}><ThumbsUp size={16}/> Helpful {review.likes?.length || " "}</button>
                                        <button onClick={() => setActiveCommentSection(isOpen ? null : rId)} className={`flex items-center gap-1.5 text-xs font-bold hover:text-blue-600`}><MessageSquare size={16}/> Comment {review.userComments?.length || " "}</button>
                                    </div>
                                    
                                    {isOpen && (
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
                                                                        <button onClick={() => handleCommentLike(rId, cId)} className={`text-[10px] font-bold ${c.likes?.includes(userId) ? 'text-blue-600' : 'text-slate-500'}`}>Like {c.likes?.length ||" "}</button>
                                                                        <button onClick={() => { setActiveReplyInputId(isReplying ? null : cId); setReplyText(""); setShowRepliesFor(showRepliesFor === cId ? null : cId); }} className="text-[10px] font-bold text-slate-500 hover:text-blue-600">Reply {c.replies?.length || " "}</button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {isReplying && ( <div className="mt-2 pl-11 flex gap-2"><input autoFocus type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write reply..." className="w-full text-xs border rounded-full px-3 py-1 outline-none focus:border-blue-400" onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(rId, cId)} /><button onClick={() => handleReplySubmit(rId, cId)} className="bg-blue-600 text-white p-1.5 rounded-full"><Send size={10}/></button></div> )}
                                                            {showRepliesFor === cId && c.replies?.map((rp: any, j: number) => (
                                                                <div key={rp._id || `rp-${j}`} className="ml-11 mt-2 pl-3 border-l-2 border-slate-100 flex flex-col gap-2">
                                                                    <div className="flex items-start gap-2">
                                                                        <div className="shrink-0">{rp.userImage ? <img src={rp.userImage} className="w-6 h-6 rounded-full object-cover"/> : <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400"><User size={12}/></div>}</div>
                                                                        <div className="flex-1">
                                                                            <div className="bg-white border border-gray-100 p-2 rounded-xl rounded-tl-none shadow-xs"><span className="font-bold text-blue-600 text-[10px] mr-1">{rp.userName}</span><span className="text-slate-600 text-sm">{rp.text}</span></div>
                                                                            <div className="flex gap-3 mt-1 pl-1"><button onClick={() => handleReplyLike(rId, cId, rp._id)} className={`text-[9px] font-bold ${rp.likes?.includes(userId) ? 'text-blue-600' : 'text-slate-400'}`}>Like {rp.likes?.length || " "}</button><button onClick={() => { setActiveReplyInputId(activeReplyInputId === rp._id ? null : rp._id); setReplyText(""); }} className="text-[9px] font-bold text-slate-400 hover:text-blue-600">Reply {rp.replies?.length || " "} </button></div>
                                                                        </div>
                                                                    </div>
                                                                    {activeReplyInputId === rp._id && (
                                                                        <div className="flex gap-2 w-full mt-1">
                                                                            <input autoFocus type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write reply..." className="w-full text-xs border rounded-full px-3 py-1 outline-none focus:border-blue-400" onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(rId, cId)} /><button onClick={() => handleReplySubmit(rId, cId)} className="bg-blue-600 text-white p-1.5 rounded-full"><Send size={10}/></button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            {selectedImages[rId] && activeCommentSection === rId && (
                                                <div className="relative w-20 h-20 mb-2 group">
                                                    <img 
                                                        src={URL.createObjectURL(selectedImages[rId]!)} 
                                                        className="w-full h-full object-cover rounded-lg border-2 border-blue-400 shadow-sm" 
                                                    />
                                                    <button 
                                                        onClick={() => setSelectedImages(prev => ({ ...prev, [rId]: null }))} 
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:scale-110 transition"
                                                    >
                                                        <XCircle size={14}/>
                                                    </button>
                                                    <span className="text-[10px] text-blue-600 block truncate font-bold mt-1">
                                                        {selectedImages[rId]?.name}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="relative mt-4 flex items-center gap-2">
                                                <input type="text" placeholder="Add a comment..." className="w-full text-xs bg-slate-100 rounded-full px-4 py-2" onKeyDown={(e: any) => { if(e.key === 'Enter') { handleComment(rId, e.target.value); e.target.value = ""; } }} /><label className="absolute right-3 top-2.5 cursor-pointer text-slate-400 hover:text-blue-500 transition"><ImageIcon size={16}/><input type="file" className="hidden" onChange={(e) => setSelectedImages(prev => ({ ...prev, [rId]: e.target.files?.[0] || null }))} /></label>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : ( <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100 text-center"><p className="text-yellow-800 font-medium">No reviews found.</p></div> )}

    <div className="mt-16 bg-slate-50 p-8 rounded-3xl border border-slate-200 max-w-4xl text-left shadow-sm">
        <h4 className="text-lg font-bold mb-4 text-slate-800">Customer Feedback</h4>
        
       
        {selectedImages["main"] && activeCommentSection === null && (
            <div className="relative w-24 h-24 mb-4 group animate-in fade-in zoom-in-95">
                <img 
                    src={URL.createObjectURL(selectedImages["main"]!)} 
                    alt="Preview" 
                    className="w-full h-full object-cover rounded-xl border-2 border-white shadow-md" 
                />
                <button 
                    onClick={() => setSelectedImages(prev => ({ ...prev, ["main"]: null }))} 
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-transform active:scale-90"
                >
                    <XCircle size={14}/>
                </button>
            </div>
        )}

        <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input 
    disabled={uploadingBox === "main"} 
    className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 pr-14 text-sm outline-none shadow-inner" 
    placeholder={uploadingBox === "main" ? "Uploading..." : "Share your experience..."} 
    onKeyDown={(e: any) => { 
        if(e.key === 'Enter' && product?._id) { 
            handleComment(null, e.target.value); 
            e.target.value = ""; 
        } 
    }} 
/>
                <label className="absolute right-4 top-4 cursor-pointer text-slate-400 hover:text-blue-500"><ImageIcon size={22}/><input type="file" className="hidden" accept="image/*" onChange={(e) => setSelectedImages(prev => ({ ...prev, ["main"]: e.target.files?.[0] || null }))} /></label>
            </div>
           <button 
    disabled={uploadingBox === "main"} 
    onClick={() => { 
        const input = document.querySelector('input[placeholder*="experience"]') as HTMLInputElement; 
        if(input && product?._id) { 
            handleComment(null, input.value); 
            input.value = ""; 
        } 
    }} 
    className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg shrink-0 group transition hover:bg-blue-600"
>
    {uploadingBox === "main" ? <Loader2 className="animate-spin" size={20}/> : <Send size={20}/>}
</button>
        </div>
        {selectedImages["main"] && activeCommentSection === null && <div className="mt-2 text-xs text-blue-600 flex items-center gap-1"><ImageIcon size={12}/> {selectedImages["main"].name}</div>}
    </div>

            </div>
            <RelatedProducts currentProduct={product} />
        </div>
    );
}; 

export default function ProductDetailPage() {
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40}/></div>}>
            <ProductDetailContent />
        </Suspense>
    );
}