import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Users,
  UserCheck,
  UserX,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Activity,
  RefreshCw,
  Filter,
  FileText,
  Printer,
  Mail,
  ChevronDown
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#3b82f6'];

interface ReportData {
  departmentStats: { _id: string; count: number }[];
  statusStats: { _id: string; count: number }[];
  monthlyHires: { _id: string; count: number }[];
  attrition: { _id: string; count: number }[];
  genderStats: { _id: string; count: number }[];
  ageDistribution: { _id: string; count: number }[];
  salaryStats: {
    total: number;
    average: number;
    min: number;
    max: number;
  };
}

const EmployeeReports: React.FC = () => {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('department');
  const [dateRange, setDateRange] = useState('month');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/hr/reports', { 
        params: { type: reportType, range: dateRange } 
      });
      setData(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [reportType, dateRange]);

  const handleExport = (format: string) => {
    toast.success(`Exporting as ${format.toUpperCase()}`);
  };

  if (loading) return <Loader size={48} />;
  if (!data) return (
    <div className="text-center py-12 text-gray-500">
      <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
      <p>No report data available</p>
    </div>
  );

  const totalEmployees = data.departmentStats.reduce((sum, d) => sum + d.count, 0);
  const activeEmployees = data.statusStats.find(s => s._id === 'active')?.count || 0;
  const attritionRate = totalEmployees > 0 
    ? Math.round(((data.attrition.reduce((sum, a) => sum + a.count, 0)) / totalEmployees) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 size={24} className="text-primary-600" />
            Employee Reports
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Comprehensive HR analytics and employee insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="input-field w-auto text-sm"
          >
            <option value="department">Department</option>
            <option value="status">Status</option>
            <option value="hiring">Hiring</option>
            <option value="attrition">Attrition</option>
            <option value="demographics">Demographics</option>
          </select>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input-field w-auto text-sm"
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>
          <button
            onClick={() => handleExport('csv')}
            className="btn-secondary text-sm inline-flex items-center gap-1"
          >
            <Download size={16} /> Export
          </button>
          <button
            onClick={fetchReports}
            className="btn-secondary text-sm inline-flex items-center gap-1"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Employees" value={totalEmployees} icon={Users} />
        <StatCard label="Active Employees" value={activeEmployees} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
        <StatCard label="Attrition Rate" value={`${attritionRate}%`} icon={TrendingDown} color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
        <StatCard label="Avg Salary" value={`₹${(data.salaryStats?.average || 0).toLocaleString()}`} icon={DollarSign} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="card">
          <h3 className="font-semibold mb-4">Department Distribution</h3>
          {data.departmentStats && data.departmentStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RePieChart>
                <Pie
                  data={data.departmentStats}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.departmentStats.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No department data</p>
          )}
        </div>

        {/* Employee Status */}
        <div className="card">
          <h3 className="font-semibold mb-4">Employee Status</h3>
          {data.statusStats && data.statusStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.statusStats}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No status data</p>
          )}
        </div>

        {/* Monthly Hiring Trend */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-green-600" />
            Monthly Hiring Trend
          </h3>
          {data.monthlyHires && data.monthlyHires.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data.monthlyHires}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No hiring data</p>
          )}
        </div>

        {/* Attrition Analysis */}
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingDown size={18} className="text-red-600" />
            Attrition Analysis
          </h3>
          {data.attrition && data.attrition.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.attrition}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No attrition data</p>
          )}
        </div>
      </div>

      {/* Demographics (Gender & Age) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Gender Diversity</h3>
          {data.genderStats && data.genderStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={data.genderStats}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.genderStats.map((_: any, i: number) => (
                    <Cell key={i} fill={['#6366f1', '#ec4899', '#f59e0b'][i % 3]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No gender data</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Age Distribution</h3>
          {data.ageDistribution && data.ageDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.ageDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No age data</p>
          )}
        </div>
      </div>

      {/* Salary Summary */}
      {data.salaryStats && (
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <DollarSign size={18} className="text-green-600" />
            Salary Summary
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-500">Total Payroll</p>
              <p className="text-lg font-bold text-primary-600">
                ₹{data.salaryStats.total?.toLocaleString() || 0}
              </p>
            </div>
            <div className="text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-500">Average Salary</p>
              <p className="text-lg font-bold text-blue-600">
                ₹{data.salaryStats.average?.toLocaleString() || 0}
              </p>
            </div>
            <div className="text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-500">Min Salary</p>
              <p className="text-lg font-bold text-green-600">
                ₹{data.salaryStats.min?.toLocaleString() || 0}
              </p>
            </div>
            <div className="text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-500">Max Salary</p>
              <p className="text-lg font-bold text-orange-600">
                ₹{data.salaryStats.max?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeReports;