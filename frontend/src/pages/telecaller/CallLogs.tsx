import React, { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const CallLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/telecaller/call-logs').then((res) => {
      setLogs(res.data.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader size={40} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Call Logs</h1>
      <div className="grid gap-3">
        {logs.length === 0 ? (
          <div className="card text-center py-12 text-gray-400">No calls logged yet.</div>
        ) : (
          logs.map((l, i) => (
            <div key={i} className="card space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-medium flex items-center gap-2">
                  <Phone size={16} /> {l.studentName} — {l.phone}
                </p>
                <div className="flex gap-2">
                  <Badge variant="info">{l.status}</Badge>
                  <Badge variant="default">{l.temperature}</Badge>
                </div>
              </div>
              <p className="text-xs text-gray-400">{new Date(l.calledAt).toLocaleString()}</p>
              {l.notes && <p className="text-sm text-gray-500">{l.notes}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CallLogs;