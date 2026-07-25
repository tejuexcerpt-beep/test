import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, DollarSign, Award, UserPlus, GraduationCap, BookOpen, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

interface AnalyticsData {
  overview: {
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    newLeads: number;
    totalAdmissions: number;
    activeAdmissions: number;
    completedAdmissions: number;
    totalRevenue: number;
    monthlyRevenue: number;
    totalEnrollments: number;
    completedEnrollments: number;
    completionRate: number;
    certificatesIssued: number;
  };
  coursePerformance: {
    _id: string;
    title: string;
    enrollments: number;
    completed: number;
    revenue: number;
    status: string;
  }[];
  dailyActivity: { _id: string; count: number }[];
  recentActivity: {
    recentLeads: any[];
    recentAdmissions: any[];
  };
}

const PartnerAnalytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/partner');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <Loader size={48} />;
  if (!data) return (
    <div className="text-center py-12 text-gray-500">
      <TrendingUp size={48} className="mx-auto mb-4 opacity-30" />
      <p>No analytics data available yet.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp size={24} className="text-primary-600" />
          Analytics Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Track your performance metrics and student engagement
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Leads" 
          value={data.overview.totalLeads} 
          icon={UserPlus} 
        />
        <StatCard 
          label="Conversion Rate" 
          value={`${data.overview.conversionRate}%`} 
          icon={TrendingUp} 
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
        <StatCard 
          label="Total Revenue" 
          value={`₹${data.overview.totalRevenue.toLocaleString()}`} 
          icon={DollarSign} 
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard 
          label="Certificates Issued" 
          value={data.overview.certificatesIssued} 
          icon={Award} 
          color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Admissions</p>
          <p className="text-xl font-bold">{data.overview.totalAdmissions}</p>
          <p className="text-xs text-gray-400">{data.overview.activeAdmissions} active</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Enrollments</p>
          <p className="text-xl font-bold text-blue-600">{data.overview.totalEnrollments}</p>
          <p className="text-xs text-gray-400">{data.overview.completedEnrollments} completed</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Completion Rate</p>
          <p className="text-xl font-bold text-green-600">{data.overview.completionRate}%</p>
          <p className="text-xs text-gray-400">of students</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Monthly Revenue</p>
          <p className="text-xl font-bold text-primary-600">₹{data.overview.monthlyRevenue.toLocaleString()}</p>
          <p className="text-xs text-gray-400">this month</p>
        </div>
      </div>

      {/* Course Performance Chart */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <BookOpen size={18} className="text-primary-600" />
          Course Performance
        </h3>
        {data.coursePerformance.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No courses yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-3 py-2">Course</th>
                  <th className="px-3 py-2 text-center">Enrollments</th>
                  <th className="px-3 py-2 text-center">Completed</th>
                  <th className="px-3 py-2 text-center">Revenue</th>
                  <th className="px-3 py-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.coursePerformance.map((course) => (
                  <tr key={course._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-3 py-3 font-medium">{course.title}</td>
                    <td className="px-3 py-3 text-center">{course.enrollments}</td>
                    <td className="px-3 py-3 text-center text-green-600">{course.completed}</td>
                    <td className="px-3 py-3 text-center text-primary-600 font-semibold">
                      ₹{course.revenue.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Badge variant={course.status === 'published' ? 'success' : 'default'}>
                        {course.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Daily Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Users size={18} className="text-primary-600" />
            Daily Student Activity (Last 7 Days)
          </h3>
          {data.dailyActivity.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No activity data</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <CheckCircle size={18} className="text-primary-600" />
            Recent Activity
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {data.recentActivity.recentLeads.length === 0 && data.recentActivity.recentAdmissions.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No recent activity</p>
            ) : (
              <>
                {data.recentActivity.recentLeads.slice(0, 3).map((lead) => (
                  <div key={lead._id} className="flex items-center gap-2 text-sm py-1 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-400">
                      New lead: <span className="font-medium">{lead.firstName} {lead.lastName}</span>
                    </span>
                    <Badge variant={lead.status === 'converted' ? 'success' : 'default'} className="text-xs ml-auto">
                      {lead.status}
                    </Badge>
                  </div>
                ))}
                {data.recentActivity.recentAdmissions.slice(0, 3).map((admission) => (
                  <div key={admission._id} className="flex items-center gap-2 text-sm py-1 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-400">
                      Admission: <span className="font-medium">{admission.firstName} {admission.lastName}</span>
                    </span>
                    <Badge variant={admission.status === 'completed' ? 'success' : 'info'} className="text-xs ml-auto">
                      {admission.progress || 0}%
                    </Badge>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartnerAnalytics;