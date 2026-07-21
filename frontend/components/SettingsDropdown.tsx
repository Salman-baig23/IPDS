"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useCurrency } from '@/context/CurrencyContext'; 

// Sample Data
const GLOBAL_SETTINGS = [
    { code: 'PK', region: 'Pakistan (English)', currency: 'PKR' },
    { code: 'US', region: 'United States (English)', currency: 'USD' },
    { code: 'IN', region: 'India (English/Hindi)', currency: 'INR' },
    { code: 'AE', region: 'UAE (English/Arabic)', currency: 'AED' },
    { code: 'FR', region: 'France (French)', currency: 'EUR' },
    { code: 'DE', region: 'Germany (German)', currency: 'EUR' },
    { code: 'CN', region: 'China (Chinese)', currency: 'CNY' },
    { code: 'TR', region: 'Turkey (Turkish)', currency: 'TRY' },
];

const getLanguage = (region: string): string => {
    const match = region.match(/\((.*?)\)/);
    return match ? match[1].trim() : '';
};

const SettingsDropdown: React.FC = () => {
    // 🔥 UPDATION: 'currency' ko read kiya Context se (bina purani logic delete kiye)
    const { currency, setCurrency } = useCurrency();
    
    const [selectedSetting, setSelectedSetting] = useState(GLOBAL_SETTINGS[0]);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState(''); 

    // 🔥 UPDATION: Ek chota effect add kiya taake page load hone par Global Currency ka Flag automatically lag jaye
    useEffect(() => {
        if (currency) {
            const matchedSetting = GLOBAL_SETTINGS.find(s => s.currency === currency);
            if (matchedSetting) {
                setSelectedSetting(matchedSetting);
            }
        }
    }, [currency]);

    const filteredSettings = useMemo(() => {
        if (!searchTerm) return GLOBAL_SETTINGS;
        return GLOBAL_SETTINGS.filter(setting =>
            setting.region.toLowerCase().includes(searchTerm.toLowerCase()) ||
            setting.currency.toLowerCase().includes(searchTerm.toLowerCase()) ||
            setting.code.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

 const handleSelect = (setting: typeof GLOBAL_SETTINGS[0]) => {
    console.log("👉 USER SELECTED:", setting.currency);
    setSelectedSetting(setting); 
    setCurrency(setting.currency); 
    setIsOpen(false);
    setSearchTerm(''); 
};
    return (
        <div 
            className="relative"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <button 
                className="text-sm font-semibold text-gray-700 hover:text-blue-900 px-3 py-1 flex items-center transition duration-150 focus:outline-none border border-transparent hover:border-gray-300 rounded-md"
            >
                <img 
                    src={`https://flagcdn.com/w40/${selectedSetting.code.toLowerCase()}.png`}
                    alt={selectedSetting.code}
                    className="w-6 h-4 object-cover rounded-sm border border-gray-200 mr-2"
                />
                <span className="font-bold text-gray-600 mr-1">{selectedSetting.currency}</span> 
                <i className="bi bi-chevron-down text-xs ml-1"></i>
            </button>

            <div 
                className={`absolute right-0 mt-1 w-72 bg-white border border-gray-200 rounded-md shadow-xl z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
            >
                <div className="p-3">
                    <input
                        type="text"
                        placeholder="Search country or currency..."
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-900 focus:border-blue-900 mb-2 text-sm outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    
                    <div className="max-h-64 overflow-y-auto custom-scrollbar">
                        {filteredSettings.length > 0 ? (
                            filteredSettings.map((setting) => (
                                <button
                                    key={setting.code}
                                    onClick={() => handleSelect(setting)}
                                    className={`w-full text-left p-2 text-sm rounded hover:bg-gray-100 flex justify-between items-center transition-colors ${setting.code === selectedSetting.code ? 'bg-blue-50' : ''}`}
                                >
                                    <span className="flex items-center">
                                        <img 
                                            src={`https://flagcdn.com/w40/${setting.code.toLowerCase()}.png`}
                                            alt={setting.code}
                                            className="w-5 h-3.5 object-cover rounded-sm border border-gray-200 mr-3"
                                        />
                                        <span className={`font-medium ${setting.code === selectedSetting.code ? 'text-blue-900' : 'text-gray-700'}`}>
                                            {setting.region.split('(')[0]} 
                                        </span>
                                    </span> 
                                    <span className="text-xs font-bold text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded">
                                        {setting.currency}
                                    </span>
                                </button>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 p-2 text-center">No regions found.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsDropdown;