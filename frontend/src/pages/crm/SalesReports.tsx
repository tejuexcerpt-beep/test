import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { DollarSign, TrendingUp, Users, Target, Download } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import { exportToCsv } from '../../utils/exportCsv';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

const SalesReports: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics/crm');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch CRM analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader size={48} />;
  if (!data) return (
    <div className="text-center py-12 text-gray-500">
      <TrendingUp size={48} className="mx-auto mb-4 opacity-30" />
      <p>No sales data available yet.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sales Reports</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track sales performance and lead conversion metrics
          </p>
        </div>
        <button
          onClick={() => exportToCsv(
            data.recentLeads ?? [],
            [
              { label: 'Name',        accessor: (r: any) => r.name },
              { label: 'Phone',       accessor: (r: any) => r.phone },
              { label: 'Status',      accessor: (r: any) => r.status },
              { label: 'Temperature', accessor: (r: any) => r.temperature },
              { label: 'Date',        accessor: (r: any) => new Date(r.createdAt).toLocaleDateString() },
            ],
            `sales-report-${new Date().toISOString().slice(0,10)}`
          )}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          <Download className="w-4 h-4" />Export CSV
        </button>
      </div>

      {/* Stats Cards */}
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
          value={`₹${data.overview.revenue?.toLocaleString() || 0}`} 
          icon={DollarSign} 
          color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
        />
        <StatCard 
          label="Interested Leads" 
          value={data.overview.interestedLeads || 0} 
          icon={Target} 
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads by Source */}
        <div className="card">
          <h3 className="font-semibold mb-4">Leads by Source</h3>
          {data.leadsBySource?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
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

        {/* Leads by Temperature */}
        <div className="card">
          <h3 className="font-semibold mb-4">Lead Temperature Distribution</h3>
          {data.leadsByTemperature?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie 
                  data={data.leadsByTemperature} 
                  dataKey="count" 
                  nameKey="_id" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={80}
                  label
                >
                  {data.leadsByTemperature.map((_: any, i: number) => (
                    <Cell key={i} fill={
                      _._id === 'hot' ? '#ef4444' : 
                      _._id === 'warm' ? '#f59e0b' : 
                      '#06b6d4'
                    } />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">No temperature data available</p>
          )}
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Users size={18} className="text-primary-600" />
          Recent Leads
        </h3>
        {data.recentLeads?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Temperature</th>
                  <th className="px-3 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLeads.map((lead: any) => (
                  <tr key={lead._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-3 py-3 font-medium">{lead.name}</td>
                    <td className="px-3 py-3">{lead.phone}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        lead.status === 'converted' ? 'bg-green-100 text-green-700' :
                        lead.status === 'interested' ? 'bg-purple-100 text-purple-700' :
                        lead.status === 'follow_up' ? 'bg-orange-100 text-orange-700' :
                        lead.status === 'lost' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        lead.temperature === 'hot' ? 'bg-red-100 text-red-700' :
                        lead.temperature === 'warm' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {lead.temperature}
                      </span>
                    </td>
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

export default SalesReports;