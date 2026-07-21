"use client";

import React, { useState, useEffect } from 'react';
import { useSession } from "next-auth/react";
import { User, Lock, Camera, Save, Loader2, CheckCircle, ShieldAlert, Mail, Shield, Trash2 } from "lucide-react";
import ProfilePhoneSettings from '@/components/ProfilePhoneSettings'; 

export default function ProfilePage() {
    const { data: session, update } = useSession();
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });

   
    const [formData, setFormData] = useState({ firstName: '', lastName: '', gender: '' });
    const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
    const [imagePreview, setImagePreview] = useState("");
    const [imageData, setImageData] = useState(""); 

    const isGoogleUser = session?.user?.provider === "google" || session?.user?.image?.includes("googleusercontent.com");

    useEffect(() => {
        if (session?.user) {
            const names = session.user.name?.split(" ") || ["", ""];
            setFormData({ 
                firstName: names[0], 
                lastName: names.slice(1).join(" "), 
           
                gender: session.user.gender || 'male' 
            });
            setImagePreview(session.user.image || "");
            setImageData(session.user.image || "");
        }
    }, [session]);

 
    const BackgroundGlow = () => (
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-50%] left-[-50%] w-96 h-96 bg-blue-600/20 rounded-full blur-3xl opacity-50"></div>
            <div className="absolute bottom-[-50%] right-[-50%] w-96 h-96 bg-purple-600/20 rounded-full blur-3xl opacity-50"></div>
        </div>
    );

   
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 400; 
                    const scaleSize = MAX_WIDTH / img.width;
                    canvas.width = MAX_WIDTH;
                    canvas.height = img.height * scaleSize;

                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                    
                    const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                    setImagePreview(compressedBase64);
                    setImageData(compressedBase64);
                };
            };
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(""); 
        setImageData("");    
    };

   
    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/user/update', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, image: imageData })
            });

            if (res.ok) {
                await update(); 
                setMsg({ type: 'success', text: 'Profile Updated Successfully!' });
            } else {
                const data = await res.json();
                setMsg({ type: 'error', text: data.message || 'Failed to update profile.' });
            }
        } catch (err) {
            setMsg({ type: 'error', text: 'Network error occurred.' });
        } finally {
            setLoading(false);
            setTimeout(() => setMsg({type:'', text:''}), 3000);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            return setMsg({ type: 'error', text: 'New passwords do not match!' });
        }
        setLoading(true);
        try {
            const res = await fetch('/api/user/update/change-password', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ oldPassword: passwords.old, newPassword: passwords.new })
            });
            const data = await res.json();
            setMsg({ type: res.ok ? 'success' : 'error', text: data.message });
            if(res.ok) setPasswords({ old: '', new: '', confirm: '' });
        } catch (err) {
            setMsg({ type: 'error', text: 'Network error occurred.' });
        } finally {
            setLoading(false);
            setTimeout(() => setMsg({type:'', text:''}), 3000);
        }
    };

    if (!session) return <div className="min-h-screen bg-gray-100 flex items-center justify-center text-slate-900">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100 pt-28 pb-12 px-4 text-gray-900">
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                
                <div className="lg:col-span-1 space-y-6">
                
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden text-white">
                        <BackgroundGlow />
                        <div className="relative z-10">
                            <div className="relative w-32 h-32 mx-auto mb-4 group">
                                <div className="w-full h-full rounded-full overflow-hidden border-4 border-blue-600 shadow-xl flex items-center justify-center bg-slate-800">
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-5xl font-extrabold text-blue-500 uppercase">
                                            {formData.firstName ? formData.firstName[0] : 'U'}
                                        </div>
                                    )}
                                    
                                    <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                                        <Camera className="w-8 h-8 text-white" />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                    </label>
                                </div>

                                {imagePreview && (
                                    <button 
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-500 p-1.5 rounded-full shadow-lg border-2 border-slate-900 transition-transform hover:scale-110 z-10"
                                        title="Remove Photo"
                                    >
                                        <Trash2 className="w-4 h-4 text-white" />
                                    </button>
                                )}
                            </div>
                            <h2 className="text-xl font-bold truncate">{formData.firstName} {formData.lastName}</h2>
                            
                            {isGoogleUser && (
                                <span className="bg-white/10 text-xs px-2 py-1 rounded-full border border-white/20 mt-2 inline-flex items-center gap-1">
                                    <i className="bi bi-google text-red-400"></i> Google Account
                                </span>
                            )}

                            <p className="text-slate-400 text-sm mt-2 mb-4 truncate">{session.user.email}</p>
                            <div className="px-4 py-1 bg-blue-600/10 text-blue-400 rounded-full text-xs font-bold uppercase tracking-widest border border-blue-500/20 inline-block">
                                {(session.user as any).role}
                            </div>
                        </div>
                    </div>

                    
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 relative overflow-hidden text-white">
                        <BackgroundGlow />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 text-slate-300 text-sm">
                                <Mail className="w-4 h-4 text-blue-500" /> {session.user.email}
                            </div>
                            <div className="flex items-center gap-3 text-slate-300 text-sm">
                                <Shield className="w-4 h-4 text-red-500" /> Account Verified
                            </div>
                        </div>
                    </div>
                </div>

               
                <div className="lg:col-span-2 space-y-8">
                    
                   
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-sm relative overflow-hidden text-white">
                        <BackgroundGlow />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <User className="text-blue-500" />
                                <h3 className="text-xl font-bold">Personal Information</h3>
                            </div>
                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">First Name</label>
                                        <input type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 transition text-white" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Last Name</label>
                                        <input type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 transition text-white" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Gender</label>
                                    <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 text-white">
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition disabled:opacity-50">
                                    {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                                    Save Profile
                                </button>
                            </form>
                        </div>
                    </div>

                
                    <ProfilePhoneSettings currentPhone={(session?.user as any)?.phoneNumber} />

                  
                    {!isGoogleUser ? (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-sm relative overflow-hidden text-white">
                            <BackgroundGlow />
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <Lock className="text-orange-500" />
                                    <h3 className="text-xl font-bold">Security & Password</h3>
                                </div>
                                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Current Password</label>
                                        <input type="password" placeholder="••••••••" value={passwords.old} onChange={e => setPasswords({...passwords, old: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-orange-500 text-white" />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">New Password</label>
                                            <input type="password" placeholder="••••••••" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 text-white" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Confirm New Password</label>
                                            <input type="password" placeholder="••••••••" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} className="bg-slate-800 border border-slate-700 p-3 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 text-white" />
                                        </div>
                                    </div>
                                    <button type="submit" disabled={loading} className="bg-orange-600 hover:bg-orange-500 px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition disabled:opacity-50">
                                        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Lock className="w-5 h-5" />}
                                        Update Password
                                    </button>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-sm relative overflow-hidden text-white flex items-center gap-6">
                            <BackgroundGlow />
                            <div className="relative z-10 p-4 bg-slate-800 rounded-full border border-slate-700 shadow-inner shrink-0">
                                <svg className="w-8 h-8" viewBox="0 0 24 24">
                                    <path fill="#EA4335" d="M12 4.8c2.1 0 4.1.8 5.6 2.3l4.2-4.2C19.3 1 15.9 0 12 0 7.2 0 3.1 2.8 1.3 6.9l4.9 3.8C7.4 7.2 9.5 4.8 12 4.8z"></path>
                                    <path fill="#FBBC05" d="M23.7 12.3c0-.9-.1-1.7-.2-2.5H12v4.7h6.6c-.3 1.5-1.1 2.8-2.4 3.6l4 3.1c2.4-2.2 3.7-5.4 3.7-8.9z"></path>
                                    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-4-3.1c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9l-4.9 3.8C3.1 21.2 7.2 24 12 24z"></path>
                                    <path fill="#4285F4" d="M5.4 14.1c-.2-.7-.4-1.4-.4-2.1s.2-1.4.4-2.1L.5 6C-1.2 9.4-1.2 14.6.5 18.1l4.9-4z"></path>
                                </svg>
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-lg font-bold text-white mb-1">Logged in with Google</h3>
                                <p className="text-slate-400 text-sm">
                                    Your password and security settings are managed by Google.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

           
            {msg.text && (
                <div className={`fixed bottom-8 right-8 p-4 rounded-2xl flex items-center gap-3 shadow-2xl animate-in slide-in-from-right duration-300 z-50 ${msg.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {msg.type === 'success' ? <CheckCircle className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
                    <span className="font-bold">{msg.text}</span>
                </div>
            )}
        </div>
    );
}