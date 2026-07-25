

// import React, { useState } from 'react';
// import { Outlet } from 'react-router-dom';
// import {
//   LayoutDashboard,
//   Users,
//   Briefcase,
//   UserPlus,
//   Calendar,
//   CalendarOff,
//   Building2,
//   BarChart3,
//   Wallet,
//   FileText,
//   FileClock,
//   Bell,
//   Settings,
// } from 'lucide-react';
// import Sidebar, { NavItem } from './Sidebar';
// import Topbar from './Topbar';

// const navItems: NavItem[] = [
//   { label: 'Dashboard', path: '', icon: LayoutDashboard },
//   {
//     label: 'Employees',
//     path: '/employees',
//     icon: Users,
//     children: [
//       { label: 'Employee List', path: '/employees' },
//       { label: 'Add Employee', path: '/employees/add' },
//       { label: 'Employee Profile', path: '/employees/profile' },
//     ],
//   },
//   { label: 'Departments', path: '/departments', icon: Building2 },
//   { label: 'Attendance', path: '/attendance', icon: Calendar },
//   { label: 'Leave Management', path: '/attendance', icon: CalendarOff },
//   { label: 'Recruitment', path: '/recruitment', icon: Briefcase },
//   { label: 'Payroll', path: '/payroll', icon: Wallet },
//   { label: 'Onboarding', path: '/onboarding', icon: UserPlus },
//   { label: 'Performance', path: '/performance', icon: BarChart3 },
//   { label: 'Documents', path: '/documents', icon: FileText },
//   { label: 'Reports', path: '/reports', icon: FileClock },
//   { label: 'Notifications', path: '/notifications', icon: Bell },
//   { label: 'Settings', path: '/settings', icon: Settings },
// ];

// const HrLayout: React.FC = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   return (
//     <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Sidebar
//         items={navItems}
//         basePath="/hr"
//         panelName="HR Management"
//         panelColor="bg-orange-600"
//         isOpen={sidebarOpen}
//         onClose={() => setSidebarOpen(false)}
//       />
//       <div className="flex-1 flex flex-col min-w-0">
//         <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/hr" />
//         <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// };

// export default HrLayout;

















import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Wallet, 
  Briefcase, 
  GraduationCap, 
  Star, 
  BarChart3, 
  Settings,
  UserPlus,
  FileText,
  Clock
} from 'lucide-react';
import Sidebar, { NavItem } from './Sidebar';
import Topbar from './Topbar';

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '', icon: LayoutDashboard },
  { label: 'Employees', path: '/employees', icon: Users },
  { label: 'Attendance', path: '/attendance', icon: Clock },
  { label: 'Leave Management', path: '/leaves', icon: Calendar },
  { label: 'Payroll', path: '/payroll', icon: Wallet },
  { label: 'Recruitment', path: '/recruitment', icon: Briefcase },
  { label: 'Training', path: '/training', icon: GraduationCap },
  { label: 'Performance', path: '/performance', icon: Star },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const HrLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar 
        items={navItems} 
        basePath="/hr" 
        panelName="HR Management" 
        panelColor="bg-orange-600" 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} profilePath="/hr/settings" />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default HrLayout;