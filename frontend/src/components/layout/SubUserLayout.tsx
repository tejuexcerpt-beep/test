import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, ListTodo, BookOpen } from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'My Tasks', path: '/tasks', icon: ListTodo },
  { label: 'Courses', path: '/courses', icon: BookOpen },
];

const SubUserLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar items={navItems} basePath="/sub-admin" panelName="Sub-Admin" panelColor="bg-violet-600" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/sub-admin" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default SubUserLayout;
