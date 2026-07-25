// import React, { useEffect, useState } from 'react';
// import { BookOpen, DollarSign, Users, TrendingUp } from 'lucide-react';
// import api from '../../api/axios';
// import StatCard from '../../components/common/StatCard';
// import Loader from '../../components/common/Loader';

// const PartnerDashboard: React.FC = () => {
//   const [data, setData] = useState<any>(null);
//   useEffect(() => { api.get('/dashboard/partner').then(res => setData(res.data.data)); }, []);
//   if (!data) return <Loader size={48}/>;
//   return (
//     <div className="space-y-6">
//       <h1 className="text-2xl font-bold">Partner Dashboard</h1>
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard label="My Courses" value={data.courses?.length || 0} icon={BookOpen}/>
//         <StatCard label="Total Enrollments" value={data.totalEnrollments} icon={Users}/>
//         <StatCard label="Total Revenue" value={`₹${data.revenue?.toLocaleString() || 0}`} icon={DollarSign}/>
//         <StatCard label="Commission Rate" value={`${data.commissionRate}%`} icon={TrendingUp} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"/>
//       </div>
//       <div className="card">
//         <h3 className="font-semibold mb-4">My Courses</h3>
//         <div className="space-y-3">
//           {data.courses?.map((c: any) => (
//             <div key={c._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
//               <div>
//                 <p className="font-medium text-sm">{c.title}</p>
//                 <p className="text-xs text-gray-500">{c.status} · {c.enrollmentCount} enrolled</p>
//               </div>
//               <span className="text-primary-600 font-semibold">₹{c.revenue?.toLocaleString() || 0}</span>
//             </div>
//           ))}
//           {(!data.courses || data.courses.length === 0) && <p className="text-gray-400 text-sm text-center py-4">No courses yet. Submit your first course!</p>}
//         </div>
//       </div>
//     </div>
//   );
// };
// export default PartnerDashboard;







import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  DollarSign, 
  Users, 
  TrendingUp, 
  UserPlus, 
  GraduationCap, 
  Award, 
  Bell,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

interface DashboardStats {
  plan: {
    type: string;
    maxCourses: number;
    isActive: boolean;
    isTrial: boolean;
    trialEndDate: string;
  };
  courses: {
    total: number;
    published: number;
    draft: number;
    remaining: number;
  };
  leads: {
    total: number;
    converted: number;
    new: number;
    followUp: number;
    conversionRate: number;
  };
  admissions: {
    total: number;
    active: number;
    completed: number;
    completionRate: number;
  };
  certificates: {
    issued: number;
  };
  revenue: number;
  unreadNotifications: number;
  recentLeads: any[];
  recentAdmissions: any[];
}

const PartnerDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/partner/dashboard-stats');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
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
      <p>No data available. Start by creating your first course!</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Partner Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage your courses, students, and track performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Plan Badge */}
          <Badge variant={data.plan.isActive ? 'success' : 'warning'}>
            {data.plan.isTrial ? '🔬 Trial' : data.plan.type.toUpperCase()} Plan
          </Badge>
          <Link to="/partner/plan" className="btn-secondary text-sm">
            {data.plan.isTrial ? 'Upgrade Now' : 'Manage Plan'}
          </Link>
        </div>
      </div>

      {/* Plan Info Banner */}
      {data.plan.isTrial && (
        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Clock size={24} className="text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-400">
                Trial Period Active
              </p>
              <p className="text-sm text-yellow-600 dark:text-yellow-500">
                Your trial ends on {data.plan.trialEndDate ? new Date(data.plan.trialEndDate).toLocaleDateString() : 'soon'}
              </p>
            </div>
          </div>
          <Link to="/partner/plan" className="btn-primary text-sm">
            Upgrade Now
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Students" 
          value={data.admissions.total} 
          icon={Users} 
        />
        <StatCard 
          label="Total Revenue" 
          value={`₹${data.revenue.toLocaleString()}`} 
          icon={DollarSign} 
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard 
          label="Courses" 
          value={`${data.courses.published}/${data.courses.total}`} 
          icon={BookOpen} 
          color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard 
          label="Conversion Rate" 
          value={`${data.leads.conversionRate}%`} 
          icon={TrendingUp} 
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Leads</p>
          <p className="text-xl font-bold">{data.leads.total}</p>
          <p className="text-xs text-gray-400">{data.leads.new} new</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Active Students</p>
          <p className="text-xl font-bold text-blue-600">{data.admissions.active}</p>
          <p className="text-xs text-gray-400">{data.admissions.completed} completed</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Certificates</p>
          <p className="text-xl font-bold text-green-600">{data.certificates.issued}</p>
          <p className="text-xs text-gray-400">issued</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Notifications</p>
          <p className="text-xl font-bold text-orange-500">{data.unreadNotifications}</p>
          <p className="text-xs text-gray-400">unread</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <UserPlus size={18} className="text-primary-600" />
              Recent Leads
            </h3>
            <Link to="/partner/leads" className="text-xs text-primary-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentLeads.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No leads yet</p>
            ) : (
              data.recentLeads.map((lead) => (
                <div key={lead._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium text-sm">{lead.firstName} {lead.lastName}</p>
                    <p className="text-xs text-gray-500">{new Date(lead.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={
                    lead.status === 'converted' ? 'success' :
                    lead.status === 'interested' ? 'info' :
                    lead.status === 'follow_up' ? 'warning' :
                    lead.status === 'not_interested' ? 'danger' :
                    'default'
                  }>
                    {lead.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Admissions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <GraduationCap size={18} className="text-primary-600" />
              Recent Admissions
            </h3>
            <Link to="/partner/admissions" className="text-xs text-primary-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentAdmissions.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No admissions yet</p>
            ) : (
              data.recentAdmissions.map((admission) => (
                <div key={admission._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium text-sm">{admission.firstName} {admission.lastName}</p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-500">Progress:</span>
                      <div className="w-20 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${admission.progress || 0}%` }}
                        />
                      </div>
                      <span className="text-gray-500">{admission.progress || 0}%</span>
                    </div>
                  </div>
                  <Badge variant={
                    admission.status === 'completed' ? 'success' :
                    admission.status === 'active' ? 'info' :
                    'default'
                  }>
                    {admission.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Course Usage */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <BookOpen size={18} className="text-primary-600" />
            Course Usage
          </h3>
          <Link to="/partner/courses" className="btn-primary text-sm">
            Manage Courses
          </Link>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-500">Used: {data.courses.total} of {data.courses.maxCourses}</span>
              <span className="text-gray-500">{data.courses.remaining} remaining</span>
            </div>
            <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all ${
                  data.courses.remaining === 0 ? 'bg-red-500' : 'bg-primary-600'
                }`}
                style={{ width: `${(data.courses.total / data.courses.maxCourses) * 100}%` }}
              />
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <div>
              <span className="text-gray-500">Published:</span>
              <span className="font-medium ml-1 text-green-600">{data.courses.published}</span>
            </div>
            <div>
              <span className="text-gray-500">Draft:</span>
              <span className="font-medium ml-1 text-yellow-600">{data.courses.draft}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartnerDashboard;