import React, { useEffect, useState } from 'react';
import { Cpu, HardDrive, Clock, Server } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';

const SystemHealth: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetch = () => api.get('/analytics/system-health').then(res => setData(res.data.data));
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <Loader size={48} />;

  const usedMem = ((data.totalMemory - data.freeMemory) / 1024 / 1024 / 1024).toFixed(2);
  const totalMem = (data.totalMemory / 1024 / 1024 / 1024).toFixed(2);
  const uptimeHrs = (data.uptime / 3600).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Health Monitoring</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Live server metrics (auto-refreshes every 10s)</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="CPU Cores" value={data.cpus.length} icon={Cpu} />
        <StatCard label="Memory Used" value={`${usedMem} / ${totalMem} GB`} icon={HardDrive} />
        <StatCard label="Server Uptime" value={`${uptimeHrs} hrs`} icon={Clock} />
        <StatCard label="Platform" value={data.platform} icon={Server} />
      </div>
      <div className="card">
        <h3 className="font-semibold mb-3">Load Average</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          {data.loadAverage.map((l: number, i: number) => (
            <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500">{['1 min', '5 min', '15 min'][i]}</p>
              <p className="text-lg font-bold">{l.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold mb-3">Node.js Version</h3>
        <p className="text-sm font-mono">{data.nodeVersion}</p>
      </div>
    </div>
  );
};
export default SystemHealth;
