import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
// import { LayoutDashboard, Phone, BarChart3,Headphones } from 'lucide-react';
import { LayoutDashboard, Phone, BarChart3, Headphones, BookOpen, ClipboardList, RefreshCcw } from 'lucide-react';   //r 20-7

import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';


const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'Lead Queue', path: '/leads', icon: Phone },
    { label: 'My Tickets', path: '/support', icon: Headphones },

     //r 20-7 
  { label: 'Call Scripts', path: '/scripts', icon: BookOpen },     
  { label: 'Call Logs', path: '/call-logs', icon: ClipboardList },
{ label: 'Follow-ups', path: '/follow-ups', icon: RefreshCcw },
  { label: 'Performance', path: '/performance', icon: BarChart3 },
  
];

const TelecallerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar items={navItems} basePath="/telecaller" panelName="Tele-Caller CRM" panelColor="bg-teal-600" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/telecaller" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default TelecallerLayout;
