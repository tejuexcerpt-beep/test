import React, { useEffect, useState } from 'react';
import {
  Users,
  TrendingUp,
  Target,
  Phone,
  Mail,
  Calendar,
  Clock,
  DollarSign,
  Award,
  UserPlus,
  UserCheck,
  UserX,
  BarChart3,
  Activity,
  Flame,
  Zap,
  CheckCircle,
  XCircle
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#3b82f6'];

interface DashboardData {
  overview: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    followUpLeads: number;
    interestedLeads: number;
    convertedLeads: number;
    lostLeads: number;
    conversionRate: number;
    totalRevenue: number;
    avgConversionDays: number;
  };
  pipeline: { _id: string; count: number }[];
  leadsBySource: { _id: string; count: number }[];
  leadsByTemperature: { _id: string; count: number }[];
  recentLeads: any[];
  weeklyTrend: { _id: string; count: number }[];
  followUpsToday: any[];
  topSources: { _id: string; count: number }[];
}

const CrmDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/dashboard/crm');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch CRM dashboard:', err);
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
      <p>No dashboard data available.</p>
    </div>
  );

  const getTemperatureColor = (temp: string) => {
    const map: Record<string, string> = {
      'hot': 'text-red-600 bg-red-100 dark:bg-red-900/30',
      'warm': 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30',
      'cold': 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
    };
    return map[temp] || 'text-gray-600 bg-gray-100 dark:bg-gray-800';
  };

  const getStatusBadgeVariant = (status: string): any => {
    const map: Record<string, any> = {
      'new': 'default',
      'contacted': 'info',
      'follow_up': 'warning',
      'interested': 'primary',
      'converted': 'success',
      'lost': 'danger',
    };
    return map[status] || 'default';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp size={24} className="text-primary-600" />
            CRM Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track your leads, conversions, and sales performance
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="input-field w-auto text-sm py-1"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Leads"
          value={data.overview.totalLeads}
          icon={Users}
        />
        <StatCard
          label="Conversion Rate"
          value={`${data.overview.conversionRate}%`}
          icon={TrendingUp}
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          label="Revenue"
          value={`₹${data.overview.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
        />
        <StatCard
          label="Avg. Conversion Time"
          value={`${data.overview.avgConversionDays || 0} days`}
          icon={Clock}
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="card text-center py-2 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">New</p>
          <p className="text-lg font-bold text-blue-600">{data.overview.newLeads}</p>
        </div>
        <div className="card text-center py-2 border-l-4 border-yellow-500">
          <p className="text-xs text-gray-500">Follow-up</p>
          <p className="text-lg font-bold text-yellow-600">{data.overview.followUpLeads}</p>
        </div>
        <div className="card text-center py-2 border-l-4 border-purple-500">
          <p className="text-xs text-gray-500">Interested</p>
          <p className="text-lg font-bold text-purple-600">{data.overview.interestedLeads}</p>
        </div>
        <div className="card text-center py-2 border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Converted</p>
          <p className="text-lg font-bold text-green-600">{data.overview.convertedLeads}</p>
        </div>
        <div className="card text-center py-2 border-l-4 border-orange-500">
          <p className="text-xs text-gray-500">Contacted</p>
          <p className="text-lg font-bold text-orange-600">{data.overview.contactedLeads}</p>
        </div>
        <div className="card text-center py-2 border-l-4 border-red-500">
          <p className="text-xs text-gray-500">Lost</p>
          <p className="text-lg font-bold text-red-600">{data.overview.lostLeads}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Distribution - Pie Chart */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Target size={18} className="text-primary-600" />
            Lead Pipeline Distribution
          </h3>
          {data.pipeline && data.pipeline.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.pipeline.map((p: any) => ({ name: p._id, value: p.count }))}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.pipeline.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No pipeline data available</p>
          )}
        </div>

        {/* Leads by Source - Bar Chart */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-primary-600" />
            Leads by Source
          </h3>
          {data.leadsBySource && data.leadsBySource.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.leadsBySource}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No source data available</p>
          )}
        </div>
      </div>

      {/* Weekly Trend + Temperature Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trend - Line Chart */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Activity size={18} className="text-primary-600" />
            Weekly Lead Trend
          </h3>
          {data.weeklyTrend && data.weeklyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data.weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No trend data available</p>
          )}
        </div>

        {/* Temperature Distribution */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Flame size={18} className="text-primary-600" />
            Lead Temperature Distribution
          </h3>
          {data.leadsByTemperature && data.leadsByTemperature.length > 0 ? (
            <div className="space-y-3">
              {data.leadsByTemperature.map((item: any) => {
                const total = data.leadsByTemperature.reduce((sum: number, i: any) => sum + i.count, 0);
                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                const colorMap: Record<string, string> = {
                  'hot': 'bg-red-500',
                  'warm': 'bg-yellow-500',
                  'cold': 'bg-blue-500',
                };
                const iconMap: Record<string, React.ReactNode> = {
                  'hot': <Flame size={16} className="text-red-500" />,
                  'warm': <Zap size={16} className="text-yellow-500" />,
                  'cold': <Snowflake size={16} className="text-blue-500" />,
                };
                return (
                  <div key={item._id} className="flex items-center gap-3">
                    <span className="w-16 text-sm font-medium flex items-center gap-1">
                      {item._id} {iconMap[item._id]}
                    </span>
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colorMap[item._id] || 'bg-gray-500'} rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium min-w-[40px] text-right">
                      {item.count} ({percentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">No temperature data available</p>
          )}
        </div>
      </div>

      {/* Follow-ups Today + Top Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Follow-ups Today */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-primary-600" />
            Follow-ups Today
            {data.followUpsToday && data.followUpsToday.length > 0 && (
              <Badge variant="danger">
                {data.followUpsToday.length}
              </Badge>
            )}
          </h3>
          {data.followUpsToday && data.followUpsToday.length > 0 ? (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {data.followUpsToday.map((lead: any) => (
                <div key={lead._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium text-sm">{lead.name}</p>
                    <p className="text-xs text-gray-500">{lead.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(lead.status)}>
                      {lead.status.replace('_', ' ')}
                    </Badge>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTemperatureColor(lead.temperature)}`}>
                      {lead.temperature}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">No follow-ups scheduled for today 🎉</p>
          )}
        </div>

        {/* Top Converting Sources */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Award size={18} className="text-primary-600" />
            Top Converting Sources
          </h3>
          {data.topSources && data.topSources.length > 0 ? (
            <div className="space-y-3">
              {data.topSources.map((source: any, index: number) => {
                const medals = ['🥇', '🥈', '🥉'];
                return (
                  <div key={source._id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-lg w-8">{medals[index] || `#${index + 1}`}</span>
                    <div className="flex-1">
                      <p className="font-medium text-sm capitalize">{source._id.replace('_', ' ')}</p>
                    </div>
                    <span className="text-primary-600 font-bold">{source.count} conversions</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">No source data available</p>
          )}
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <UserPlus size={18} className="text-primary-600" />
          Recent Leads
        </h3>
        {data.recentLeads && data.recentLeads.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Temperature</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLeads.map((lead: any) => (
                  <tr key={lead._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-3 py-3 font-medium">{lead.name}</td>
                    <td className="px-3 py-3">{lead.phone}</td>
                    <td className="px-3 py-3">
                      <Badge variant={getStatusBadgeVariant(lead.status)}>
                        {lead.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTemperatureColor(lead.temperature)}`}>
                        {lead.temperature}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs capitalize">{lead.source || '—'}</td>
                    <td className="px-3 py-3 text-xs text-gray-500">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-400 py-8">No recent leads</p>
        )}
      </div>
    </div>
  );
};

// Snowflake component for cold temperature
const Snowflake: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 2v20M6 6l12 12M18 6L6 18M4 12h16" />
  </svg>
);

export default CrmDashboard;