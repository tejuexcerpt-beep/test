import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const Leaderboard: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users?role=student&limit=20').then(res => {
      const sorted = res.data.data.sort((a: any, b: any) => (b.xpPoints || 0) - (a.xpPoints || 0));
      setData(sorted);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader size={40}/>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Trophy size={24} className="text-yellow-500"/> Leaderboard</h1>
      <div className="space-y-2">
        {data.map((u, i) => (
          <div key={u._id} className={`card flex items-center gap-4 ${i < 3 ? 'border-primary-200 dark:border-primary-800' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-yellow-400 text-white' : i === 1 ? 'bg-gray-300 text-gray-700' : i === 2 ? 'bg-amber-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
              {i + 1}
            </div>
            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-semibold text-primary-600">
              {u.firstName?.[0]}{u.lastName?.[0]}
            </div>
            <div className="flex-1">
              <p className="font-medium">{u.firstName} {u.lastName}</p>
              <p className="text-xs text-gray-500">Streak: {u.streak || 0} days</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary-600">{u.xpPoints || 0} XP</p>
              <p className="text-xs text-gray-500">{u.coins || 0} coins</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Leaderboard;
