// import React, { useEffect, useState } from 'react';
// import { Phone, UserCheck, Calendar, BarChart3 } from 'lucide-react';
// import api from '../../api/axios';
// import StatCard from '../../components/common/StatCard';
// import Loader from '../../components/common/Loader';

// const TelecallerDashboard: React.FC = () => {
//   const [data, setData] = useState<any>(null);
//   useEffect(() => { api.get('/dashboard/telecaller').then(res => setData(res.data.data)); }, []);
//   if (!data) return <Loader size={48}/>;
//   return (
//     <div className="space-y-6">
//       <h1 className="text-2xl font-bold">Tele-Caller Dashboard</h1>
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard label="My Leads" value={data.stats.totalLeads} icon={Phone}/>
//         <StatCard label="Today's Calls" value={data.stats.todayCalls} icon={BarChart3} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"/>
//         <StatCard label="Converted" value={data.stats.converted} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"/>
//         <StatCard label="Follow-ups Today" value={data.stats.pendingFollowUps} icon={Calendar} color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"/>
//       </div>
//       <div className="card">
//         <h3 className="font-semibold mb-3">Today's Follow-ups</h3>
//         {data.followUps?.length === 0 ? <p className="text-gray-400 text-sm">No follow-ups scheduled for today.</p> :
//           data.followUps?.map((l: any) => (
//             <div key={l._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
//               <div><p className="font-medium text-sm">{l.name}</p><p className="text-xs text-gray-500">{l.phone}</p></div>
//               <span className={`badge ${l.temperature === 'hot' ? 'bg-red-100 text-red-600' : l.temperature === 'warm' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'}`}>{l.temperature}</span>
//             </div>
//           ))}
//       </div>
//     </div>
//   );
// };
// export default TelecallerDashboard;







import React, { useEffect, useState } from 'react';
import { Phone, UserCheck, Calendar, BarChart3, TrendingUp } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const TelecallerDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/telecaller')
      .then(res => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader size={48} />;
  if (!data) return <p className="text-gray-500">No data available</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tele-Caller Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Your assigned students and performance metrics
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="My Leads" value={data.stats.totalLeads} icon={Phone} />
        <StatCard 
          label="Today's Calls" 
          value={data.stats.todayCalls} 
          icon={BarChart3} 
          color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
        />
        <StatCard 
          label="Converted" 
          value={data.stats.converted} 
          icon={UserCheck} 
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" 
        />
        <StatCard 
          label="Follow-ups Today" 
          value={data.stats.pendingFollowUps} 
          icon={Calendar} 
          color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Follow-ups */}
        <div className="card">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Calendar size={18} className="text-orange-500" />
            Today's Follow-ups
          </h3>
          {data.followUps?.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">
              No follow-ups scheduled for today. 🎉
            </p>
          ) : (
            <div className="space-y-2">
              {data.followUps?.map((l: any) => (
                <div key={l._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium text-sm">{l.name}</p>
                    <p className="text-xs text-gray-500">{l.phone}</p>
                  </div>
                  <Badge variant={
                    l.temperature === 'hot' ? 'danger' : 
                    l.temperature === 'warm' ? 'warning' : 'info'
                  }>
                    {l.temperature}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-600" />
            Quick Stats
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Conversion Rate</p>
              <p className="text-xl font-bold text-primary-600">
                {data.stats.totalLeads > 0 
                  ? Math.round((data.stats.converted / data.stats.totalLeads) * 100) 
                  : 0}%
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Total Calls</p>
              <p className="text-xl font-bold">{data.stats.totalLeads > 0 ? '—' : '0'}</p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <p className="text-xs text-yellow-700 dark:text-yellow-400">
              💡 Tip: Follow up with your hot leads first for better conversion rates!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TelecallerDashboard;