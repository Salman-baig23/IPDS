"use client";
import React, { useState } from 'react';
import { useSession } from "next-auth/react"; 
import { Smartphone, Loader2, CheckCircle, ShieldAlert, ChevronRight, Lock, PhoneCall, Globe, ChevronDown } from "lucide-react";

const COUNTRIES = [
    { code: '+92', flag: '🇵🇰', name: 'Pakistan', limit: 10 }, 
    { code: '+971', flag: '🇦🇪', name: 'UAE', limit: 9 },     
    { code: '+1', flag: '🇺🇸', name: 'USA', limit: 10 },      
    { code: '+44', flag: '🇬🇧', name: 'UK', limit: 10 },
    { code: '+91', flag: '🇮🇳', name: 'India', limit: 10 },
];

export default function ProfilePhoneSettings({ currentPhone }: { currentPhone?: string }) {
    const { data: session, update } = useSession();
    
    const [step, setStep] = useState<'idle' | 'security-otp' | 'new-input' | 'new-otp'>('idle');
    const [countryCode, setCountryCode] = useState('+92');
    const [newPhone, setNewPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });

    const selectedCountry = COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];
    const registeredPhone = (session?.user as any)?.phoneNumber || currentPhone;
    const isGoogleUser = (session?.user as any)?.provider === "google";

   
    const handleSecurityRequest = async () => {
        setLoading(true); setMsg({ type: '', text: '' });
        try {
            const res = await fetch('/api/profile/phone-request', {
                method: 'POST',
                body: JSON.stringify({ isSecurityCheck: true })
            });
            if (res.ok) { setStep('security-otp'); setMsg({ type: 'success', text: `OTP sent to ${registeredPhone}` }); }
            else { const data = await res.json(); setMsg({ type: 'error', text: data.message }); }
        } catch (error) { setMsg({ type: 'error', text: 'Network Error' }); }
        setLoading(false);
    };

    const handleSecurityVerify = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/profile/phone-verify', {
                method: 'POST',
                body: JSON.stringify({ otp, isSecurityCheck: true })
            });
            if (res.ok) { setStep('new-input'); setOtp(''); setMsg({ type: 'success', text: 'Verified! Enter new number.' }); }
            else { setMsg({ type: 'error', text: 'Invalid Code' }); }
        } catch (error) { setMsg({ type: 'error', text: 'Failed' }); }
        setLoading(false);
    };

    const handleNewPhoneRequest = async () => {
        const fullNumber = `${countryCode}${newPhone}`;
        if (newPhone.length !== selectedCountry.limit) return setMsg({ type: 'error', text: `Enter ${selectedCountry.limit} digits.` });
        setLoading(true);
        try {
            const res = await fetch('/api/profile/phone-request', {
                method: 'POST',
                body: JSON.stringify({ newPhoneNumber: fullNumber })
            });
            if (res.ok) { setStep('new-otp'); setMsg({ type: 'success', text: `OTP sent to ${fullNumber}` }); }
            else { const data = await res.json(); setMsg({ type: 'error', text: data.message }); }
        } catch (error) { setMsg({ type: 'error', text: 'Error' }); }
        setLoading(false);
    };

    const handleFinalVerify = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/profile/phone-verify', {
                method: 'POST',
                body: JSON.stringify({ otp })
            });
            if (res.ok) {
                await update({ phoneNumber: `${countryCode}${newPhone}` }); 
                setMsg({ type: 'success', text: 'Updated!' });
                setTimeout(() => window.location.reload(), 1500);
            } else { setMsg({ type: 'error', text: 'Invalid OTP' }); }
        } catch (error) { setMsg({ type: 'error', text: 'Failed' }); }
        setLoading(false);
    };

    return (
        <div className="bg-[#0f172a] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-w-3xl mx-auto transition-all duration-500">
            {/* Header: Dark Theme Matched */}
            <div className="px-8 py-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-blue-600 rounded-xl">
                        <Smartphone className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white tracking-tight text-lg">Identity Security</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Two-step verification</p>
                    </div>
                </div>
                {step !== 'idle' && (
                    <button onClick={() => { setStep('idle'); setMsg({type:'', text:''}); }} className="text-xs font-bold text-slate-500 hover:text-red-500 transition-all uppercase">Cancel</button>
                )}
            </div>

            <div className="p-8 min-h-[300px] flex flex-col justify-center">
                {/* Notification Area */}
                {msg.text && (
                    <div className={`p-4 rounded-xl mb-6 text-xs font-bold flex items-center gap-3 animate-in fade-in duration-300 ${msg.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                        {msg.type === 'success' ? <CheckCircle size={16}/> : <ShieldAlert size={16}/>}
                        {msg.text}
                    </div>
                )}

              

                {step === 'idle' && (
                    <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900/40 p-6 rounded-2xl border border-slate-800 gap-6">
                        <div className="flex items-center gap-5 w-full">
                            <div className="h-14 w-14 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 shadow-inner"><Globe size={24} /></div>
                            <div className="flex-1">
                                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Primary Access</p>
                                <p className="text-2xl font-mono font-black text-white tracking-tighter">
                                    {registeredPhone || "Unlinked"}
                                </p>
                                {isGoogleUser && (
                                    <div className="flex items-center gap-1.5 mt-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                                        <span className="text-[9px] text-blue-400 font-black uppercase tracking-tighter">Managed by Google Account</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        {!isGoogleUser && (
                            <button 
                                onClick={registeredPhone ? handleSecurityRequest : () => setStep('new-input')} 
                                className="w-full md:w-auto bg-blue-600 text-white px-8 py-3.5 rounded-xl font-black text-sm transition-all hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-900/20"
                            >
                                {registeredPhone ? "Update" : "Link Phone"}
                            </button>
                        )}
                    </div>
                )}

                {step === 'new-input' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="relative min-w-[140px]">
                                <label className="text-[10px] text-slate-500 font-bold uppercase mb-2 block tracking-widest">Country</label>
                                <select 
                                    className="w-full p-4 bg-slate-800 border border-slate-700 rounded-xl appearance-none font-bold text-white outline-none focus:border-blue-500 transition-all cursor-pointer"
                                    value={countryCode}
                                    onChange={(e) => { setCountryCode(e.target.value); setNewPhone(''); }}
                                >
                                    {COUNTRIES.map(c => (
                                        <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                                    ))}
                                </select>
                                <ChevronDown size={18} className="absolute right-4 bottom-4 pointer-events-none text-slate-500" />
                            </div>

                            <div className="relative flex-1">
                                <label className="text-[10px] text-slate-500 font-bold uppercase mb-2 block tracking-widest">Phone Number</label>
                                <input 
                                    type="tel" placeholder="300 1234567" maxLength={selectedCountry.limit}
                                    className="w-full p-4 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl font-bold text-white outline-none tracking-widest transition-all"
                                    value={newPhone} onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, ""))}
                                />
                                <div className="absolute right-4 bottom-4 text-[10px] font-black text-slate-600">
                                    {newPhone.length}/{selectedCountry.limit}
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={handleNewPhoneRequest} 
                            disabled={loading || newPhone.length !== selectedCountry.limit} 
                            className="w-full bg-blue-600 py-4 rounded-xl font-black text-white transition-all hover:bg-blue-500 disabled:opacity-30"
                        >
                            {loading ? <Loader2 className="animate-spin mx-auto" /> : "Request Secure OTP"}
                        </button>
                    </div>
                )}

                {(step === 'security-otp' || step === 'new-otp') && (
                   <div className="text-center space-y-6 animate-in zoom-in-95 duration-300">
                        <div className="inline-flex p-4 bg-blue-500/10 rounded-full">
                            <Lock className="text-blue-500 w-8 h-8" />
                        </div>
                        <div>
                            <h4 className="text-xl font-black text-white">Enter OTP Code</h4>
                            <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Check your mobile for 6-digit signature</p>
                        </div>
                        <input 
                            type="text" placeholder="••••••" maxLength={6}
                            className="w-full max-w-[280px] p-4 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-2xl text-center text-4xl font-black tracking-[0.4em] outline-none text-white transition-all"
                            value={otp} onChange={(e) => setOtp(e.target.value)}
                        />
                        <button 
                            onClick={step === 'security-otp' ? handleSecurityVerify : handleFinalVerify} 
                            disabled={loading || otp.length < 6} 
                            className="w-full bg-blue-600 py-4 rounded-xl font-black text-white transition-all hover:bg-blue-500 disabled:opacity-40"
                        >
                            {loading ? <Loader2 className="animate-spin mx-auto" /> : "Authorize Change"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}