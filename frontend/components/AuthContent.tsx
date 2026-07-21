"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from "next-auth/react"; 
import { PhoneCall, ChevronDown, ShieldCheck, ShieldAlert } from "lucide-react"; 

const COUNTRIES = [
    { code: '+92', flag: '🇵🇰', name: 'Pakistan', limit: 10 }, 
    { code: '+971', flag: '🇦🇪', name: 'UAE', limit: 9 },     
    { code: '+1', flag: '🇺🇸', name: 'USA', limit: 10 },      
    { code: '+44', flag: '🇬🇧', name: 'UK', limit: 10 },
    { code: '+91', flag: '🇮🇳', name: 'India', limit: 10 },
];

interface AuthContentProps {
    initialMode?: 'login' | 'signup';
}

const AuthContent: React.FC<AuthContentProps> = ({ initialMode = 'login' }) => {
    const router = useRouter();
    const { status } = useSession(); 
    
    useEffect(() => {
        if (status === "authenticated") {
            router.push("/");
        }
    }, [status, router]);

    const [isLoginView, setIsLoginView] = useState(initialMode === 'login');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [countryCode, setCountryCode] = useState('+92');

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        gender: 'male',
        phoneNumber: '', 
    });

    const [strength, setStrength] = useState(0);

   
    const calculateStrength = (pass: string) => {
        let score = 0;
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[a-z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[@$!%*?&]/.test(pass)) score++;
        setStrength(score);
    };

    useEffect(() => {
        setIsLoginView(initialMode === 'login');
        setError('');
        setSuccessMsg('');
    }, [initialMode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
       
        if (name === 'password') {
            calculateStrength(value);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setIsLoading(true);

        if (isLoginView) {
            try {
                const result = await signIn("credentials", {
                    email: formData.email,
                    password: formData.password,
                    redirect: false, 
                });

                if (result?.error) {
                    setError("Invalid email or password. Please try again.");
                    setIsLoading(false);
                } else {
                    window.location.href = "/"; 
                }
            } catch (err) {
                setError("An unexpected error occurred during login.");
                setIsLoading(false);
            }

        } else {
            try {
                if (formData.password !== formData.confirmPassword) {
                    setError("Passwords do not match!");
                    setIsLoading(false);
                    return;
                }

                const finalData = {
                    ...formData,
                    phoneNumber: `${countryCode}${formData.phoneNumber.replace(/\D/g, "")}`
                };

                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(finalData), 
                });

                const data = await res.json();

                if (!data.success) {
                    setError(data.message || "Registration failed");
                    setIsLoading(false);
                } else {
                    setSuccessMsg('Account created successfully! Redirecting to login...');
                    setTimeout(() => {
                        setIsLoginView(true);
                        router.push('/auth/signin');
                    }, 2000);
                }
            } catch (err) {
                setError("Network Error: Registration failed.");
                setIsLoading(false);
            }
        }
    };

    const toggleView = () => {
        setError('');
        if (isLoginView) {
            router.push('/auth/signup');
        } else {
            router.push('/auth/signin');
        }
    };

    const handleGoogleLogin = () => {
        signIn("google", { callbackUrl: "/" });
    };

    const selectedCountry = COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];
    
    if (status === "authenticated") return null;

    return (
        <div className="flex justify-center items-center py-10 min-h-screen bg-gray-100 font-sans">
            <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl max-w-md w-full border border-slate-800 relative overflow-hidden">
                
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute top-[-50%] left-[-50%] w-96 h-96 bg-blue-600/20 rounded-full blur-3xl opacity-50"></div>
                    <div className="absolute bottom-[-50%] right-[-50%] w-96 h-96 bg-purple-600/20 rounded-full blur-3xl opacity-50"></div>
                </div>

                <button type="button" onClick={() => router.push('/')} className="absolute top-4 right-4 text-slate-400 hover:text-white transition z-10">
                    <i className="bi bi-x-lg text-xl"></i>
                </button>
                
                <div className="relative z-10 text-center mb-8">
                    <div className="inline-block p-3 bg-white/10 backdrop-blur-md rounded-full shadow-lg mb-4 border border-white/10">
                        <span className="text-3xl">🔐</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        {isLoginView ? 'Welcome Back' : 'Join IPDS'}
                    </h1>
                </div>
                
                {error && (
                    <div className="bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-6 text-sm backdrop-blur-sm relative z-10 font-bold border-l-4 border-l-red-500">
                        <i className="bi bi-exclamation-triangle-fill mr-2"></i> {error}
                    </div>
                )}
                
                {successMsg && (
                    <div className="bg-green-900/50 border border-green-500/50 text-green-200 px-4 py-3 rounded-lg mb-6 text-sm backdrop-blur-sm relative z-10 font-bold border-l-4 border-l-green-500">
                        <i className="bi bi-check-circle-fill mr-2"></i> {successMsg}
                    </div>
                )}
                
                <form onSubmit={handleFormSubmit} className="relative z-10 space-y-5">
                    
                    {!isLoginView && (
                        <>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="w-full">
                                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">First Name</label>
                                    <input name="firstName" type="text" className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white" placeholder="John" value={formData.firstName} onChange={handleChange} required />
                                </div>
                                <div className="w-full">
                                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Last Name</label>
                                    <input name="lastName" type="text" className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white" placeholder="Doe" value={formData.lastName} onChange={handleChange} required />
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="w-full sm:w-1/3">
                                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Code</label>
                                    <div className="relative">
                                        <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white appearance-none outline-none focus:ring-2 focus:ring-blue-500" value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
                                            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div className="w-full sm:w-2/3">
                                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Mobile Number</label>
                                    <div className="relative">
                                        <PhoneCall size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                        <input name="phoneNumber" type="tel" className="w-full pl-10 p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white tracking-widest" placeholder={selectedCountry.limit + " digits"} maxLength={selectedCountry.limit} value={formData.phoneNumber} onChange={handleChange} required />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Gender</label>
                                <select name="gender" className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white appearance-none" value={formData.gender} onChange={handleChange} required>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </>
                    )}
                    
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Email Address</label>
                        <div className="relative">
                            <i className="bi bi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                            <input name="email" type="email" className="w-full pl-10 p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500" placeholder="name@example.com" value={formData.email} onChange={handleChange} required />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Password</label>
                        <div className="relative">
                            <i className="bi bi-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                            <input name="password" type="password" className="w-full pl-10 p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                        </div>

                        {!isLoginView && formData.password.length > 0 && (
                            <div className="mt-3 space-y-2 animate-in fade-in duration-300">
                                <div className="flex gap-1.5 h-1">
                                    {[1, 2, 3, 4, 5].map((level) => (
                                        <div key={level} className={`h-full flex-1 rounded-full transition-all duration-500 ${
                                            strength >= level 
                                            ? strength <= 2 ? 'bg-red-500' : strength <= 4 ? 'bg-yellow-500' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]'
                                            : 'bg-slate-800'
                                        }`}></div>
                                    ))}
                                </div>
                                <div className="flex justify-between items-center px-0.5">
                                    <span className={`text-[9px] font-black uppercase tracking-tighter ${strength === 5 ? 'text-green-400' : 'text-slate-500'}`}>
                                        {strength === 0 && 'Empty'}
                                        {strength === 1 && 'Very Weak'}
                                        {strength === 2 && 'Weak'}
                                        {strength === 3 && 'Fair'}
                                        {strength === 4 && 'Good'}
                                        {strength === 5 && 'Strong (Senior@23 Level)'}
                                    </span>
                                    {strength === 5 ? <ShieldCheck size={10} className="text-green-400" /> : <ShieldAlert size={10} className="text-slate-600" />}
                                </div>
                            </div>
                        )}

                        {isLoginView && (
                            <div className="flex justify-end mt-2">
                                <button type="button" onClick={() => router.push('/auth/forgot-password')} className="text-[10px] font-bold text-blue-400 hover:text-blue-300 transition uppercase tracking-widest">
                                    Forgot Password?
                                </button>
                            </div>
                        )}
                    </div>

                    {!isLoginView && (
                        <div>
                            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Confirm Password</label>
                            <div className="relative">
                                <i className="bi bi-lock-fill absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                                <input name="confirmPassword" type="password" className="w-full pl-10 p-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} required />
                            </div>
                        </div>
                    )}
                    
                    <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl transition duration-200 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50">
                        {isLoading ? 'Processing...' : (isLoginView ? 'Sign In' : 'Create Account')} <i className="bi bi-arrow-right"></i>
                    </button>
                </form>

                <div className="my-6 flex items-center justify-center relative z-10">
                    <hr className="grow border-slate-700"/>
                    <span className="px-3 text-xs text-slate-500 font-medium uppercase">Or continue with</span>
                    <hr className="grow border-slate-700"/>
                </div>

                <button type="button" onClick={handleGoogleLogin} className="relative z-10 w-full bg-white text-gray-800 hover:bg-gray-50 font-bold py-3 px-4 rounded-xl transition duration-200 flex items-center justify-center space-x-2 shadow-sm">
                    <i className="bi bi-google text-red-500"></i>
                    <span>Google</span>
                </button>
                
               <div className="text-slate-400 text-sm"> 
    {isLoginView ? "New to IPDS?" : "Already have an account?"}
    <button type="button" className="text-blue-400 hover:text-blue-300 ml-1.5 font-bold hover:underline transition" onClick={toggleView}>
        {isLoginView ? 'Create Account' : 'Log In'}
    </button>
</div>
            </div>
        </div>
    );
};

export default AuthContent;