"use client";
import React, { useState, useEffect } from 'react';
import { Lock, Phone, ArrowRight, Loader2, CheckCircle, ShieldCheck, ChevronLeft, ChevronDown, PhoneCall, Timer, KeyRound, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { useSession } from "next-auth/react";

const COUNTRIES = [
    { code: '+92', flag: '🇵🇰', name: 'Pakistan', limit: 10 }, 
    { code: '+971', flag: '🇦🇪', name: 'UAE', limit: 9 },     
    { code: '+1', flag: '🇺🇸', name: 'USA', limit: 10 },      
    { code: '+44', flag: '🇬🇧', name: 'UK', limit: 10 },
    { code: '+91', flag: '🇮🇳', name: 'India', limit: 10 },
];

export default function ForgotPasswordPage() {
    const router = useRouter();
    const { status } = useSession(); 

 
    useEffect(() => {
        if (status === "authenticated") {
            router.push("/");
        }
    }, [status, router]);

    const [step, setStep] = useState<'phone' | 'otp' | 'password'>('phone');
    const [countryCode, setCountryCode] = useState('+92'); 
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState(''); 
    
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [countdown, setCountdown] = useState(0); 

    const selectedCountry = COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const startLockdownTimer = (errorText: string) => {
        const match = errorText.match(/after\s+(\d+)/); 
        if (match) {
            const timeValue = parseInt(match[1]);
            setCountdown(errorText.includes("hour") ? timeValue * 3600 : timeValue * 60);
        }
    };

    const handleResendOTP = async () => {
        if (countdown > 0) return;
        setOtp(''); 
        const fullNumber = `${countryCode}${phone}`;
        setLoading(true); setMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ phoneNumber: fullNumber, action: 'REQUEST_OTP' })
            });
            const data = await res.json();

            if (data.success) {
                setMsg({ type: 'success', text: `A fresh code has been sent to ${fullNumber}` });
            } else {
                if (data.error?.includes("attempts")) startLockdownTimer(data.error);
                setMsg({ type: 'error', text: data.error });
            }
        } catch (error) {
            setMsg({ type: 'error', text: 'Resend failed. Check connection.' });
        }
        setLoading(false);
    };

    const handleRequestOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        if (countdown > 0) return;

        const fullNumber = `${countryCode}${phone}`;
        setLoading(true); setMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ phoneNumber: fullNumber, action: 'REQUEST_OTP' })
            });
            const data = await res.json();

            if (data.success) {
                setStep('otp');
                setMsg({ type: 'success', text: `Verification code sent to ${fullNumber}` });
            } else {
                if (data.error?.includes("attempts")) startLockdownTimer(data.error);
                setMsg({ type: 'error', text: data.error });
            }
        } catch (error) {
            setMsg({ type: 'error', text: 'Network connection failed' });
        }
        setLoading(false);
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        const fullNumber = `${countryCode}${phone}`;
        setLoading(true); setMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ phoneNumber: fullNumber, otp, action: 'VERIFY_OTP' })
            });
            const data = await res.json();

            if (data.success) {
                setStep('password');
                setMsg({ type: 'success', text: 'Identity verified! Please set your new password.' });
            } else {
                if (data.error?.includes("attempts")) startLockdownTimer(data.error);
                setMsg({ type: 'error', text: data.error });
            }
        } catch (error) {
            setMsg({ type: 'error', text: 'Verification failed' });
        }
        setLoading(false);
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setMsg({ type: 'error', text: 'Passwords do not match!' });
        }

        const fullNumber = `${countryCode}${phone}`;
        setLoading(true); setMsg({ type: '', text: '' });

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ phoneNumber: fullNumber, otp, newPassword, action: 'RESET_PASSWORD' })
            });
            const data = await res.json();

            if (data.success) {
                setMsg({ type: 'success', text: 'Password reset successful! Redirecting...' });
                setTimeout(() => router.push('/auth/signin?reset=success'), 2000);
            } else {
                setMsg({ type: 'error', text: data.error });
            }
        } catch (error) {
            setMsg({ type: 'error', text: 'Update failed, try again.' });
        }
        setLoading(false);
    };

    
    if (status === "authenticated") return null;

    return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            <div className="absolute top-[-5%] left-[-5%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-5%] right-[-5%] w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px]"></div>

            <div className="w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative z-10">
                <div className="h-1.5 w-full bg-linear-to-r from-blue-600 to-indigo-600"></div>
                
                <div className="p-10">
                    <div className="mb-8 text-center">
                        <div className="inline-flex p-4 bg-blue-600/10 rounded-2xl mb-4 ring-8 ring-blue-600/5">
                            <ShieldCheck className="text-blue-500 w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-black text-white tracking-tight">Recovery</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Step {step === 'phone' ? '1' : step === 'otp' ? '2' : '3'} of 3</p>
                    </div>

                    {msg.text && (
                        <div className={`p-4 rounded-xl mb-6 text-xs font-bold flex items-center gap-3 animate-in fade-in duration-300 ${msg.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                            {msg.type === 'success' ? <CheckCircle size={16}/> : <ShieldCheck size={16}/>}
                            {msg.text}
                        </div>
                    )}

                    {step === 'phone' && (
                        <form onSubmit={handleRequestOTP} className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                            <div className="flex flex-col gap-5">
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Region</label>
                                    <div className="relative">
                                        <select className="w-full p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white font-bold appearance-none focus:border-blue-500 outline-none transition-all cursor-pointer" value={countryCode} onChange={(e) => { setCountryCode(e.target.value); setPhone(''); }}>
                                            {COUNTRIES.map(c => <option key={c.code} value={c.code} className="bg-slate-900">{c.flag} {c.code} - {c.name}</option>)}
                                        </select>
                                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Phone Number</label>
                                    <div className="relative group">
                                        <PhoneCall className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5 group-focus-within:text-blue-500" />
                                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="Mobile Number" maxLength={selectedCountry.limit} className="w-full p-4 pl-12 pr-14 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white font-bold focus:border-blue-500 outline-none transition-all tracking-widest" required />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded">{phone.length}/{selectedCountry.limit}</div>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" disabled={loading || phone.length !== selectedCountry.limit || countdown > 0} className="w-full bg-blue-600 py-4 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-blue-500 active:scale-95 disabled:opacity-50">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : countdown > 0 ? <><Timer size={18}/> Wait {countdown}s</> : <>Find Account <ArrowRight size={18} /></>}
                            </button>
                        </form>
                    )}

                    {step === 'otp' && (
                        <form onSubmit={handleVerifyOTP} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                            <div className="text-center">
                                <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4 block">Verify OTP</label>
                                <input type="text" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="000000" className="w-full p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white text-center text-4xl font-black tracking-[0.4em] focus:border-blue-500 outline-none" required />
                            </div>
                            
                            <div className="flex flex-col gap-3">
                                <button type="submit" disabled={loading || otp.length < 6 || countdown > 0} className="w-full bg-blue-600 py-4 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-blue-500 active:scale-95 disabled:opacity-50">
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : countdown > 0 ? <><Timer size={18}/> Wait {countdown}s</> : <>Verify Identity <ArrowRight size={18} /></>}
                                </button>
                                
                                <button 
                                    type="button" 
                                    onClick={handleResendOTP} 
                                    disabled={loading || countdown > 0} 
                                    className="w-full text-[10px] text-blue-500 font-black uppercase tracking-widest hover:text-white transition-all disabled:hidden flex items-center justify-center gap-2"
                                >
                                    <RefreshCw size={12} /> Resend New Code
                                </button>
                                
                                <button type="button" onClick={() => { setStep('phone'); setMsg({ type: '', text: '' }); }} className="w-full text-[10px] text-slate-500 font-black uppercase tracking-widest hover:text-white transition-all">Change Number</button>
                            </div>
                        </form>
                    )}

                    {step === 'password' && (
                        <form onSubmit={handleResetPassword} className="space-y-6 animate-in zoom-in-95 duration-300">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">New Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5 group-focus-within:text-blue-500" />
                                        <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full p-4 pl-12 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white font-bold focus:border-blue-500 outline-none transition-all" required />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Confirm New Password</label>
                                    <div className="relative group">
                                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5 group-focus-within:text-blue-500" />
                                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" className="w-full p-4 pl-12 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white font-bold focus:border-blue-500 outline-none transition-all" required />
                                    </div>
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-green-600 py-4 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-green-500 active:scale-95 disabled:opacity-50">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <>Update Password <CheckCircle size={18} /></>}
                            </button>
                        </form>
                    )}
                    
                    <div className="mt-8 text-center">
                         <Link href="/auth/signin" className="inline-flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-widest hover:text-white transition-all">
                            <ChevronLeft size={14} /> Back to Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}