"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Server, Users, Box, Settings, LogOut } from 'lucide-react';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  href: string; 
}

export default function Sidebar() {
 
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 text-center border-b border-gray-700">
        <h1 className="text-2xl font-bold tracking-wider text-blue-400">IPDS ADMIN</h1>
        <p className="text-xs text-gray-400 mt-1">Industrial Control Panel</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
       
        <NavItem icon={<LayoutDashboard size={20}/>} label="Dashboard" href="/admin" isActive={pathname === '/admin'} />
        <NavItem icon={<Users size={20}/>} label="User Management" href="/admin/users" isActive={pathname === '/admin/users'} />
        <NavItem icon={<Box size={20}/>} label="Product Catalog" href="/admin/products" isActive={pathname === '/admin/products'} />
        <NavItem icon={<Settings size={20}/>} label="Settings" href="/admin/settings" isActive={pathname === '/admin/settings'} />
      </nav>

      <div className="p-4 border-t border-gray-700">
        <Link href="/login" className="flex items-center gap-3 text-red-400 hover:text-red-300 w-full px-4 py-2 transition">
          <LogOut size={20} />
          <span>Logout</span>
        </Link>
      </div>
    </aside>
  );
}


function NavItem({ icon, label, href, isActive }: NavItemProps & { isActive: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
    }`}>
      {icon}
      <span className="font-medium">{label}</span>
    </Link>
  );
}