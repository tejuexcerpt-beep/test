import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/analytics/dashboard').then(res => setData(res.data.data)); }, []);
  if (!data) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform-Wide Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Deep dive into platform performance metrics</p>
      </div>
      <div className="card">
        <h3 className="font-semibold mb-4">Users by Role</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.usersByRole}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
            <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#6366f1" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
export default AnalyticsPage;
