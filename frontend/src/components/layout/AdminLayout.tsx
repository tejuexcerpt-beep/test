import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Users,Briefcase, ShieldCheck, DollarSign,Phone, Megaphone, Radio, FolderTree, Ticket, Award, Activity, FileClock, Building2, BarChart3, Settings,GraduationCap } from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'Courses', path: '/courses', icon: BookOpen },
  { label: 'Users', path: '/users', icon: Users },

  { label: 'Students', path: '/students', icon: GraduationCap },  // ← NEW
  { label: 'Partners', path: '/partners', icon: Briefcase }, // ← NEW



  { label: 'Roles & Permissions', path: '/roles', icon: ShieldCheck },
  { label: 'Finance', path: '/finance', icon: DollarSign },
  { label: 'Ads Management', path: '/ads', icon: Megaphone },
  { label: 'Broadcast Center', path: '/broadcast', icon: Radio },
  { label: 'Categories', path: '/categories', icon: FolderTree },
  { label: 'Coupons', path: '/coupons', icon: Ticket },
  { label: 'Certificates', path: '/certificates', icon: Award },
    { label: 'Telecaller Performance', path: '/telecaller-performance', icon: Phone },

  { label: 'System Health', path: '/system-health', icon: Activity },
  { label: 'Audit Logs', path: '/audit-logs', icon: FileClock },
  { label: 'Tenants', path: '/tenants', icon: Building2 },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar items={navItems} basePath="/admin" panelName="Super Admin" panelColor="bg-primary-600" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/admin/settings" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default AdminLayout;
