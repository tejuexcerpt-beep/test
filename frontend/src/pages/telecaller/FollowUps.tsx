import React, { useEffect, useState } from 'react';
import { RefreshCcw, Phone, Mail } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const tabs = [
  { key: 'due', label: 'Due Today / Overdue' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'all', label: 'All' },
];

const FollowUps: React.FC = () => {
  const [tab, setTab] = useState<'due' | 'upcoming' | 'all'>('due');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowUps = (filter: string) => {
    setLoading(true);
    api.get(`/telecaller/follow-ups?filter=${filter}`).then((res) => {
      setItems(res.data.data);
      setLoading(false);
    });
  };

  useEffect(() => { fetchFollowUps(tab); }, [tab]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Follow-ups</h1>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-3 py-1.5 rounded-lg text-sm ${tab === t.key ? 'bg-teal-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader size={40} />
      ) : (
        <div className="grid gap-3">
          {items.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">No follow-ups here.</div>
          ) : (
            items.map((f) => (
              <div key={f._id} className="card space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium flex items-center gap-2">
                    <RefreshCcw size={16} /> {f.name}
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="info">{f.status}</Badge>
                    <Badge variant="default">{f.temperature}</Badge>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Follow-up: {new Date(f.followUpDate).toLocaleString()}
                </p>
                <div className="flex gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><Phone size={14} /> {f.phone}</span>
                  <span className="flex items-center gap-1"><Mail size={14} /> {f.email}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default FollowUps;