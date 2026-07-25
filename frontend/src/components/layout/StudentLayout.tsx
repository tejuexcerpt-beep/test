import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, GraduationCap, Award, User, Cpu, MessageSquare, LifeBuoy, CreditCard, Video, Trophy } from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'Course Catalog', path: '/catalog', icon: BookOpen },
  { label: 'My Courses', path: '/my-courses', icon: GraduationCap },
  { label: 'Certificates', path: '/certificates', icon: Award },
  { label: 'Circuit Simulator', path: '/simulator', icon: Cpu },
  { label: 'Live Sessions', path: '/live-sessions', icon: Video },
  { label: 'Discussion Forum', path: '/forum', icon: MessageSquare },
  { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  { label: 'Payments', path: '/payments', icon: CreditCard },
  { label: 'Support', path: '/support', icon: LifeBuoy },
  { label: 'Profile', path: '/profile', icon: User },
];

const StudentLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar items={navItems} basePath="/student" panelName="Student" panelColor="bg-secondary-600" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/student/profile" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default StudentLayout;
