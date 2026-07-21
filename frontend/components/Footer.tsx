// components/Footer.tsx
"use client";

import React from 'react';
import Link from 'next/link';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-white mt-12 py-8 border-t border-red-600">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
              
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 border-b border-gray-700 pb-6">
                    
                   
                    <div>
                        <h4 className="text-lg font-bold text-red-400 mb-3">IPDS Project</h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link 
                                    href="/about" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    About Us 
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    href="/login" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    Sign In / Register 
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    href="/contact" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    Contact Support 
                                </Link>
                            </li>
                        </ul>
                    </div>

                    
                    <div>
                        <h4 className="text-lg font-bold text-red-400 mb-3">Discovery & Help</h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link 
                                    href="/trending" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    Trending Dashboard 
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    href="/price-alerts" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    Price Alerts 
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    href="/faqs" 
                                    className="hover:text-red-300 transition"
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    FAQs 
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold text-red-400 mb-3">Data Sources (FYP)</h4>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>Daraz</li>
                            <li>eBay</li>
                            <li>FlipKart</li>
                        </ul>
                    </div>

                    
                    <div>
                        <h4 className="text-lg font-bold text-red-400 mb-3">Connect</h4>
                        <p className="text-sm text-gray-400 mb-2">University of Gujrat, CS Dept.</p>
                        <div className="flex space-x-3 text-xl">
                           <a 
  href="https://www.linkedin.com/in/salman-baig-b846243aa" 
  target="_blank" 
  rel="noopener noreferrer"
>
    <i className="bi bi-linkedin hover:text-blue-400 cursor-pointer"></i>
</a>
                            <i className="bi bi-github hover:text-gray-400 cursor-pointer"></i>
                        </div>
                    </div>
                </div>

                
                <div className="text-center text-sm text-gray-400 pt-4">
                    <p>&copy; {new Date().getFullYear()} IPDS - Intelligent Product Discovery System. All rights reserved. (Academic Prototype)</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;