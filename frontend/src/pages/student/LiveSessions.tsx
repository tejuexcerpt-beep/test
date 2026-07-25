import React, { useEffect, useState } from 'react';
import { Video, ExternalLink } from 'lucide-react';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const LiveSessions: React.FC = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/live-sessions?limit=20').then(res => setSessions(res.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <Loader size={40}/>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Live Sessions</h1>
      {sessions.length === 0 ? (
        <div className="card text-center py-16 text-gray-500">No upcoming live sessions.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sessions.map(s => (
            <div key={s._id} className="card">
              <div className="flex items-start justify-between mb-2">
                <Badge variant={s.status === 'live' ? 'danger' : 'info'}>{s.status === 'live' ? '🔴 LIVE' : s.status}</Badge>
                <Badge>{s.sessionType?.replace('_', ' ')}</Badge>
              </div>
              <h3 className="font-semibold mb-1">{s.title}</h3>
              <p className="text-sm text-gray-500 mb-3">{new Date(s.scheduledAt).toLocaleString()}</p>
              {s.meetingLink && (
                <a href={s.meetingLink} target="_blank" rel="noreferrer" className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                  <ExternalLink size={14}/> {s.status === 'live' ? 'Join Now' : 'Meeting Link'}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default LiveSessions;
