


// ////////////

// import React, { useState } from 'react';
// import { Outlet } from 'react-router-dom';
// import { 
//   LayoutDashboard, 
//   BookOpen, 
//   Users, 
//   Phone, 
//   GraduationCap, 
//   Award, 
//   DollarSign,
//   Crown,
//   MessageSquare,
//   Bell,
//   Settings,
//   BarChart3
// } from 'lucide-react';
// import Sidebar, { NavItem } from './Sidebar';
// import Topbar from './Topbar';

// const navItems: NavItem[] = [
//   { label: 'Dashboard', path: '', icon: LayoutDashboard },
//   { label: 'My Courses', path: '/courses', icon: BookOpen },
//   { label: 'Leads', path: '/leads', icon: Phone },
//   { label: 'Admissions', path: '/admissions', icon: GraduationCap },
//   { label: 'Certificates', path: '/certificates', icon: Award },
//   { label: 'Plan & Subscription', path: '/plan', icon: Crown },
//   { label: 'Payouts', path: '/payouts', icon: DollarSign },
//   { label: 'Analytics', path: '/analytics', icon: BarChart3 },
//   { label: 'Support', path: '/support', icon: MessageSquare },
//   { label: 'Notifications', path: '/notifications', icon: Bell },
//   { label: 'Settings', path: '/settings', icon: Settings },
// ];

// const PartnerLayout: React.FC = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   return (
//     <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Sidebar 
//         items={navItems} 
//         basePath="/partner" 
//         panelName="Partner" 
//         panelColor="bg-indigo-600" 
//         isOpen={sidebarOpen} 
//         onClose={() => setSidebarOpen(false)} 
//       />
//       <div className="flex-1 flex flex-col min-w-0">
//         <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/partner/settings" />
//         <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// };
// export default PartnerLayout;










////////////

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Phone, 
  GraduationCap, 
  Award, 
  DollarSign,
  Crown,
  MessageSquare,
  Bell,
  Settings,
  BarChart3,
  Shield
} from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'My Courses', path: '/courses', icon: BookOpen },
  { label: 'Leads', path: '/leads', icon: Phone },
  { label: 'Admissions', path: '/admissions', icon: GraduationCap },
  { label: 'Certificates', path: '/certificates', icon: Award },

  { label: 'Plan & Subscription', path: '/plan', icon: Crown },
  { label: 'Payouts', path: '/payouts', icon: DollarSign },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Support', path: '/support', icon: MessageSquare },
  { label: 'Notifications', path: '/notifications', icon: Bell },
    { label: 'KYC', path: '/kyc', icon: Shield }, // ← NEW

  { label: 'Settings', path: '/settings', icon: Settings },
];

const PartnerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar 
        items={navItems} 
        basePath="/partner" 
        panelName="Partner" 
        panelColor="bg-indigo-600" 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/partner/settings" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default PartnerLayout;