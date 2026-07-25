import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Kanban,
  FileBarChart,
  Users,
  HeadphonesIcon,
  Megaphone,
  Smartphone,
  Sparkles,
  MessageSquare,
  CheckSquare,
  Receipt,
  Settings,
} from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard',       path: '',               icon: LayoutDashboard },
  { label: 'Lead Pipeline',   path: '/pipeline',      icon: Kanban },
  { label: 'Sales Reports',   path: '/reports',       icon: FileBarChart },
  { label: 'Students',        path: '/students',      icon: Users },
  { label: 'Support',         path: '/support',       icon: HeadphonesIcon },
  { label: 'Marketing',       path: '/marketing',     icon: Megaphone },
  { label: 'Mobile CRM',      path: '/mobile-crm',    icon: Smartphone },
  { label: 'AI Engine',       path: '/ai-engine',     icon: Sparkles },
  { label: 'AI Chatbot',      path: '/ai-chatbot',    icon: MessageSquare },
  { label: 'Productivity',    path: '/productivity',  icon: CheckSquare },
  { label: 'Billing',         path: '/billing',       icon: Receipt },
  { label: 'CRM Settings',    path: '/settings',      icon: Settings },
];

const CrmLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar
        items={navItems}
        basePath="/crm"
        panelName="CRM Sales"
        panelColor="bg-rose-600"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/crm" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CrmLayout;
