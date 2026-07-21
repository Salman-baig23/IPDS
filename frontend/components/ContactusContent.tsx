"use client";

import React, { useState } from 'react';

const ContactContent: React.FC = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
       
        console.log("Form Submitted:", formData);
        setIsSubmitted(true);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 mt-5 pt-5 pb-20">
            
           
            <div className="bg-slate-900 p-12 rounded-3xl shadow-2xl mb-12 text-center border border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute top-[-50%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-[-50%] right-[-10%] w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10">
                    <div className="inline-block p-4 bg-white/10 backdrop-blur-md rounded-full shadow-lg mb-6 border border-white/10">
                        <span className="text-4xl">🎧</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
                        Get in <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-indigo-400">Touch</span>
                    </h1>
                    <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-light">
                        Have a question about IPDS or need help with price alerts? 
                        Our team is here to assist you 24/7.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                
               
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Send us a Message</h2>
                    
                    {isSubmitted ? (
                        <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-xl text-center">
                            <i className="bi bi-check-circle-fill text-4xl mb-3 inline-block"></i>
                            <h3 className="text-xl font-bold">Message Sent!</h3>
                            <p>Thank you for contacting us. We will get back to you shortly.</p>
                            <button 
                                onClick={() => setIsSubmitted(false)}
                                className="mt-4 text-sm font-bold underline hover:text-green-800"
                            >
                                Send another message
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">Your Name</label>
                                    <input 
                                        type="text" name="name" required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                        placeholder="John Doe"
                                        value={formData.name} onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">Email Address</label>
                                    <input 
                                        type="email" name="email" required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                        placeholder="john@example.com"
                                        value={formData.email} onChange={handleChange}
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2">Subject</label>
                                <input 
                                    type="text" name="subject" required
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                    placeholder="How can we help?"
                                    value={formData.subject} onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2">Message</label>
                                <textarea 
                                    name="message" required rows={5}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition resize-none"
                                    placeholder="Write your message here..."
                                    value={formData.message} onChange={handleChange}
                                ></textarea>
                            </div>

                            <button 
                                type="submit"
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2"
                            >
                                <i className="bi bi-send-fill"></i> Send Message
                            </button>
                        </form>
                    )}
                </div>

               
                <div className="space-y-6">
                    
                    {/* Address Card */}
                    <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4 hover:shadow-md transition">
                        <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                            <i className="bi bi-geo-alt-fill"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-blue-900">Our Location</h3>
                            <p className="text-blue-700 mt-1 leading-relaxed">
                                Department of Computer Science,<br/>
                                Faculty of Computing & IT,<br/>
                                <strong>University of Gujrat</strong>, Pakistan.
                            </p>
                        </div>
                    </div>

                    
                    <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex items-start gap-4 hover:shadow-md transition">
                        <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                            <i className="bi bi-envelope-fill"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-green-900">Email Support</h3>
                            <p className="text-green-700 mt-1">
                                support@ipds.uog.edu.pk <br/>
                                info@ipds.com
                            </p>
                        </div>
                    </div>

                   
                    <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 flex items-start gap-4 hover:shadow-md transition">
                        <div className="bg-purple-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 shadow-md">
                            <i className="bi bi-telephone-fill"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-purple-900">Call Us</h3>
                            <p className="text-purple-700 mt-1">
                                +92 300 1234567 <br/>
                                (Mon - Fri, 9am - 5pm)
                            </p>
                        </div>
                    </div>

                   
                    <div className="rounded-2xl overflow-hidden shadow-md border border-gray-200 h-64 w-full bg-gray-200 relative group">
                        <img 
                            src="https://via.placeholder.com/800x400/e2e8f0/94a3b8?text=Map+View" 
                            alt="Map Location" 
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition">
                             <button className="bg-white text-slate-900 px-4 py-2 rounded-full font-bold shadow-lg text-sm">
                                View on Google Maps
                             </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ContactContent;