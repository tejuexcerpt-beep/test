

// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   Users, UserCheck, CalendarOff, Briefcase, Clock, Building,
//   Calendar, DollarSign, Activity, FileText, RefreshCw, UserPlus,
// } from 'lucide-react';
// import { HrDashboardStats } from '../../types/hr';
// import { getHrDashboard } from '../../api/hr';

// const deptColors = ['bg-blue-500', 'bg-pink-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-teal-500', 'bg-indigo-500', 'bg-red-500'];
// const currency = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

// const HrDashboard: React.FC = () => {
//   const navigate = useNavigate();
//   const [data, setData] = useState<HrDashboardStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [lastUpdated, setLastUpdated] = useState(new Date());

//   const load = async () => {
//     setLoading(true);
//     try {
//       const stats = await getHrDashboard();
//       setData(stats);
//       setLastUpdated(new Date());
//     } catch {
//       // handled by empty state below
//     }
//     setLoading(false);
//   };

//   useEffect(() => { load(); }, []);

//   const quickActions = [
//     { label: 'Add Employee', icon: Users, color: 'blue', onClick: () => navigate('/hr/employees') },
//     { label: 'Apply Leave', icon: CalendarOff, color: 'orange', onClick: () => navigate('/hr/leave') },
//     { label: 'Post Job', icon: Briefcase, color: 'purple', onClick: () => navigate('/hr/recruitment') },
//     { label: 'Generate Payslip', icon: DollarSign, color: 'green', onClick: () => navigate('/hr/payroll') },
//     { label: 'Mark Attendance', icon: Clock, color: 'pink', onClick: () => navigate('/hr/attendance') },
//     { label: 'View Reports', icon: FileText, color: 'teal', onClick: () => navigate('/hr/reports') },
//   ];

//   if (loading && !data) {
//     return (
//       <div className="flex flex-col items-center justify-center py-24 gap-3">
//         <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
//         <p className="text-sm text-gray-400">Loading dashboard...</p>
//       </div>
//     );
//   }

//   if (!data) {
//     return (
//       <div className="space-y-4">
//         <div>
//           <h1 className="text-2xl font-bold tracking-tight">HR Dashboard</h1>
//           <p className="text-sm text-gray-500 mt-0.5">Workforce overview at a glance</p>
//         </div>
//         <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-center py-14 text-gray-400">
//           Couldn't load dashboard data.
//           <button onClick={load} className="text-primary-600 font-medium underline underline-offset-2 ml-1.5 hover:text-primary-700">
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const { cards, charts, payrollSummary, recentLeaveRequests } = data;
//   const totalDeptEmployees = charts.departmentDistribution.reduce((s, d) => s + d.count, 0) || 1;

//   const statCards = [
//     {
//       label: 'Total Employees',
//       value: cards.totalEmployees,
//       sub: `${cards.newEmployeesThisMonth} new this month`,
//       subColor: 'text-blue-600',
//       icon: Users,
//       accent: 'border-l-blue-500',
//       iconBg: 'bg-blue-50 dark:bg-blue-500/10',
//       iconColor: 'text-blue-600 dark:text-blue-400',
//     },
//     {
//       label: 'Present Today',
//       value: cards.presentToday,
//       sub: `${cards.absentToday} absent`,
//       subColor: 'text-red-500',
//       icon: UserCheck,
//       accent: 'border-l-emerald-500',
//       iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
//       iconColor: 'text-emerald-600 dark:text-emerald-400',
//     },
//     {
//       label: 'Pending Leave Requests',
//       value: cards.pendingLeaveRequests,
//       sub: `${cards.onLeaveToday} on leave today`,
//       subColor: 'text-amber-600',
//       icon: CalendarOff,
//       accent: 'border-l-amber-500',
//       iconBg: 'bg-amber-50 dark:bg-amber-500/10',
//       iconColor: 'text-amber-600 dark:text-amber-400',
//     },
//     {
//       label: 'Payroll (this month)',
//       value: currency(payrollSummary.totalNet),
//       sub: `${payrollSummary.count} payslip(s) generated`,
//       subColor: 'text-indigo-600',
//       icon: Briefcase,
//       accent: 'border-l-indigo-500',
//       iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
//       iconColor: 'text-indigo-600 dark:text-indigo-400',
//     },
//   ];

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
//         <div>
//           <p className="text-xs font-semibold tracking-wide text-primary-600 uppercase mb-1">HR Overview</p>
//           <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">HR Dashboard</h1>
//         </div>
//         <div className="flex items-center gap-3">
//           <span className="text-xs text-gray-400">
//             Last updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//           </span>
//           <button
//             onClick={load}
//             className="inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors shadow-sm"
//           >
//             <RefreshCw size={14} /> Refresh
//           </button>
//         </div>
//       </div>

//       {/* Stat cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         {statCards.map((stat) => (
//           <div
//             key={stat.label}
//             className={`rounded-xl border border-gray-200 dark:border-gray-800 border-l-4 ${stat.accent} bg-white dark:bg-gray-900 p-4 hover:shadow-md transition-shadow`}
//           >
//             <div className="flex items-start justify-between">
//               <div className="min-w-0">
//                 <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.label}</p>
//                 <p className="text-2xl font-bold mt-1.5 text-gray-900 dark:text-gray-50">{stat.value}</p>
//                 <p className={`text-xs mt-1 font-medium ${stat.subColor}`}>{stat.sub}</p>
//               </div>
//               <div className={`p-2.5 rounded-lg ${stat.iconBg} shrink-0`}>
//                 <stat.icon className={stat.iconColor} size={20} />
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
//         <div className="lg:col-span-2 space-y-5">
//           {/* Department distribution */}
//           <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
//             <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100 mb-4">
//               <Building size={16} className="text-primary-600" /> Employees by Department
//             </h3>
//             <div className="space-y-4">
//               {charts.departmentDistribution.length === 0 && (
//                 <p className="text-sm text-gray-400 py-4 text-center">No active employees assigned to departments yet.</p>
//               )}
//               {charts.departmentDistribution.map((dept, i) => (
//                 <div key={dept.department}>
//                   <div className="flex items-center justify-between text-sm mb-1.5">
//                     <span className="text-gray-600 dark:text-gray-300 font-medium">{dept.department}</span>
//                     <span className="font-semibold text-gray-900 dark:text-gray-100">{dept.count}</span>
//                   </div>
//                   <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
//                     <div
//                       className={`h-1.5 rounded-full ${deptColors[i % deptColors.length]} transition-all duration-500`}
//                       style={{ width: `${(dept.count / totalDeptEmployees) * 100}%` }}
//                     />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Employee growth */}
//           <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
//             <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100 mb-5">
//               <Activity size={16} className="text-primary-600" /> Employee Growth (last 6 months)
//             </h3>
//             <div className="flex items-end gap-3 h-32">
//               {charts.employeeGrowth.map((m) => {
//                 const max = Math.max(...charts.employeeGrowth.map((x) => x.count), 1);
//                 return (
//                   <div key={m.month} className="flex-1 flex flex-col items-center gap-2 group">
//                     <div className="w-full flex items-end h-full">
//                       <div
//                         className="w-full bg-primary-500 group-hover:bg-primary-600 rounded-t-md transition-all duration-300"
//                         style={{ height: `${(m.count / max) * 100}%`, minHeight: 4 }}
//                       />
//                     </div>
//                     <span className="text-xs text-gray-400 font-medium">{m.month}</span>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         <div className="space-y-5">
//           {/* Pending leave requests */}
//           <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
//             <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100 mb-4">
//               <Calendar size={16} className="text-primary-600" /> Pending Leave Requests
//             </h3>
//             <div className="space-y-1">
//               {recentLeaveRequests.length === 0 && (
//                 <p className="text-sm text-gray-400 py-4 text-center">No pending leave requests.</p>
//               )}
//               {recentLeaveRequests.map((leave) => (
//                 <div
//                   key={leave._id}
//                   className="flex items-center gap-3 p-2.5 -mx-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/60 rounded-lg transition-colors cursor-pointer"
//                   onClick={() => navigate('/hr/leave')}
//                 >
//                   <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white dark:ring-gray-900 shrink-0">
//                     {leave.employeeId?.userId ? `${leave.employeeId.userId.firstName[0]}${leave.employeeId.userId.lastName[0]}` : '?'}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
//                       {leave.employeeId?.userId ? `${leave.employeeId.userId.firstName} ${leave.employeeId.userId.lastName}` : 'Unknown'}
//                     </p>
//                     <p className="text-xs text-gray-500 capitalize">{leave.leaveType.replace('_', ' ')} · {leave.days} day(s)</p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* This month */}
//           <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
//             <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100 mb-4">
//               <UserPlus size={16} className="text-primary-600" /> This Month
//             </h3>
//             <div className="grid grid-cols-2 gap-3">
//               <div className="p-3.5 bg-gray-50 dark:bg-gray-800/60 rounded-lg text-center border border-gray-100 dark:border-gray-800">
//                 <p className="text-xl font-bold text-gray-900 dark:text-gray-50">{cards.newEmployeesThisMonth}</p>
//                 <p className="text-xs text-gray-500 mt-0.5">New Hires</p>
//               </div>
//               <div className="p-3.5 bg-gray-50 dark:bg-gray-800/60 rounded-lg text-center border border-gray-100 dark:border-gray-800">
//                 <p className="text-xl font-bold text-gray-900 dark:text-gray-50">{cards.interviewsToday}</p>
//                 <p className="text-xs text-gray-500 mt-0.5">Interviews Today</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Quick actions */}
//       <div>
//         <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase mb-3">Quick Actions</p>
//         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
//           {quickActions.map((action) => (
//             <button
//               key={action.label}
//               onClick={action.onClick}
//               className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all p-4 text-center group"
//             >
//               <div className={`w-9 h-9 mx-auto mb-2 rounded-lg bg-${action.color}-50 dark:bg-${action.color}-500/10 flex items-center justify-center group-hover:scale-105 transition-transform`}>
//                 <action.icon size={17} className={`text-${action.color}-600 dark:text-${action.color}-400`} />
//               </div>
//               <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{action.label}</p>
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HrDashboard;



















import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  Calendar, 
  TrendingUp, 
  Briefcase, 
  Wallet,
  UserPlus,
  BarChart3,
  ChevronRight,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#3b82f6'];

interface DashboardData {
  stats: {
    total: number;
    active: number;
    onLeave: number;
    onNotice: number;
    newHires: number;
    departments: number;
    pendingLeaves: number;
    pendingPayrolls: number;
  };
  departmentDistribution: { _id: string; count: number }[];
  leaveTrend: { _id: string; count: number }[];
  recentActivities: {
    type: string;
    action: string;
    user: string;
    date: string;
    details: string;
  }[];
}

const HrDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/hr/dashboard-stats');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch HR dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader size={48} />;
  if (!data) return (
    <div className="text-center py-12 text-gray-500">
      <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
      <p>No HR data available</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Users size={24} className="text-orange-600" />
          HR Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Manage your workforce and HR operations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-3">
        <StatCard label="Total Employees" value={data.stats.total} icon={Users} />
        <StatCard label="Active" value={data.stats.active} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
        <StatCard label="On Leave" value={data.stats.onLeave} icon={UserX} color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" />
        <StatCard label="On Notice" value={data.stats.onNotice} icon={Clock} color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
        <StatCard label="New Hires" value={data.stats.newHires} icon={UserPlus} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
        <StatCard label="Departments" value={data.stats.departments} icon={Briefcase} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
        <StatCard label="Pending Leaves" value={data.stats.pendingLeaves} icon={Calendar} color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" />
        <StatCard label="Pending Payroll" value={data.stats.pendingPayrolls} icon={Wallet} color="bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Briefcase size={18} className="text-primary-600" />
            Department Distribution
          </h3>
          {data.departmentDistribution && data.departmentDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.departmentDistribution}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.departmentDistribution.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No department data available</p>
          )}
        </div>

        {/* Leave Trend */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Activity size={18} className="text-primary-600" />
            Monthly Leave Trend
          </h3>
          {data.leaveTrend && data.leaveTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.leaveTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No leave trend data available</p>
          )}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Activity size={18} className="text-primary-600" />
          Recent Activities
        </h3>
        {data.recentActivities && data.recentActivities.length > 0 ? (
          <div className="space-y-3">
            {data.recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800">
                <div className={`p-2 rounded-full ${
                  activity.type === 'leave' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600' :
                  activity.type === 'employee' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' :
                  'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                }`}>
                  {activity.type === 'leave' ? <Calendar size={16} /> :
                   activity.type === 'employee' ? <UserPlus size={16} /> :
                   <Activity size={16} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.user}</p>
                  <p className="text-xs text-gray-500">{activity.action}</p>
                </div>
                <div className="text-right">
                  <Badge variant="default" className="text-xs">{activity.details}</Badge>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(activity.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-8">No recent activities</p>
        )}
      </div>
    </div>
  );
};

export default HrDashboard;