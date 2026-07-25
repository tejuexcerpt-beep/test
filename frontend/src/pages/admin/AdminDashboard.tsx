import React, { useEffect, useState } from 'react';
import { Users, BookOpen, DollarSign, GraduationCap, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/dashboard').then(res => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader size={48} />;
  if (!data) return <p className="text-gray-500">No data available.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Platform-wide overview and analytics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={data.overview.totalUsers} icon={Users} trend={`+${data.overview.newUsersMonth} this month`} trendUp />
        <StatCard label="Total Courses" value={data.overview.totalCourses} icon={BookOpen} trend={`${data.overview.publishedCourses} published`} trendUp />
        <StatCard label="Total Revenue" value={`₹${data.overview.totalRevenue.toLocaleString()}`} icon={DollarSign} trend={`₹${data.overview.monthlyRevenue.toLocaleString()} this month`} trendUp />
        <StatCard label="Completion Rate" value={`${data.overview.completionRate}%`} icon={GraduationCap} trend={`${data.overview.completedEnrollments} completed`} trendUp />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp size={18} /> Revenue Trend (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
              <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Enrollment by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.enrollmentByCategory} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={90} label={(e) => e._id}>
                {data.enrollmentByCategory.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Daily Active Users (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.dau}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Top Performing Courses</h3>
          <div className="space-y-3">
            {data.topCourses.map((c: any, i: number) => (
              <div key={c._id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.title}</p>
                  <p className="text-xs text-gray-500">{c.enrollmentCount} enrolled · ⭐ {c.rating?.toFixed(1) || '0.0'}</p>
                </div>
                <span className="text-sm font-semibold text-primary-600">₹{(c.revenue || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
