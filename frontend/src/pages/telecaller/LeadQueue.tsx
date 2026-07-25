// import React, { useEffect, useState } from 'react';
// import { Phone } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Modal from '../../components/common/Modal';
// import Badge from '../../components/common/Badge';
// import Loader from '../../components/common/Loader';

// const LeadQueue: React.FC = () => {
//   const [leads, setLeads] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedLead, setSelectedLead] = useState<any>(null);
//   const [disposition, setDisposition] = useState({ status: 'contacted', temperature: 'warm', notes: '', outcome: '', followUpDate: '' });

//   const fetchLeads = () => api.get('/telecaller/leads').then(res => { setLeads(res.data.data); setLoading(false); });
//   useEffect(() => { fetchLeads(); }, []);

//   const saveDisposition = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await api.post(`/telecaller/leads/${selectedLead._id}/disposition`, disposition);
//       toast.success('Disposition saved');
//       setSelectedLead(null);
//       fetchLeads();
//     } catch { toast.error('Failed to save'); }
//   };

//   if (loading) return <Loader size={40}/>;

//   return (
//     <div className="space-y-6">
//       <h1 className="text-2xl font-bold">Lead Queue</h1>
//       <div className="space-y-2">
//         {leads.length === 0 ? <div className="card text-center py-12 text-gray-400">No leads assigned.</div> :
//           leads.map(l => (
//             <div key={l._id} className="card flex items-center justify-between">
//               <div>
//                 <p className="font-medium">{l.name}</p>
//                 <p className="text-sm text-gray-500">{l.phone} · {l.source}</p>
//                 {l.followUpDate && <p className="text-xs text-orange-500">Follow up: {new Date(l.followUpDate).toLocaleDateString()}</p>}
//               </div>
//               <div className="flex items-center gap-2">
//                 <Badge variant={l.temperature === 'hot' ? 'danger' : l.temperature === 'warm' ? 'warning' : 'info'}>{l.temperature}</Badge>
//                 <Badge variant={l.status === 'converted' ? 'success' : 'default'}>{l.status}</Badge>
//                 <button onClick={() => setSelectedLead(l)} className="btn-primary text-xs flex items-center gap-1 py-1.5">
//                   <Phone size={14}/> Call
//                 </button>
//               </div>
//             </div>
//           ))}
//       </div>

//       <Modal isOpen={!!selectedLead} onClose={() => setSelectedLead(null)} title={`Disposition: ${selectedLead?.name}`}>
//         <form onSubmit={saveDisposition} className="space-y-3">
//           <p className="text-sm font-medium">Phone: {selectedLead?.phone}</p>
//           <div className="grid grid-cols-2 gap-3">
//             <select value={disposition.status} onChange={(e) => setDisposition({ ...disposition, status: e.target.value })} className="input-field">
//               {['contacted', 'interested', 'not_interested', 'callback', 'converted', 'lost'].map(s => <option key={s} value={s}>{s}</option>)}
//             </select>
//             <select value={disposition.temperature} onChange={(e) => setDisposition({ ...disposition, temperature: e.target.value })} className="input-field">
//               {['hot', 'warm', 'cold'].map(t => <option key={t} value={t}>{t}</option>)}
//             </select>
//           </div>
//           <textarea placeholder="Call notes" value={disposition.notes} onChange={(e) => setDisposition({ ...disposition, notes: e.target.value })} className="input-field" rows={3}/>
//           <input type="datetime-local" placeholder="Follow-up date" value={disposition.followUpDate} onChange={(e) => setDisposition({ ...disposition, followUpDate: e.target.value })} className="input-field"/>
//           <button type="submit" className="btn-primary w-full">Save Disposition</button>
//         </form>
//       </Modal>
//     </div>
//   );
// };
// export default LeadQueue;



////updated by sagar



import React, { useEffect, useState } from 'react';
import { Phone, CheckCircle, XCircle, Clock, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

interface Lead {
  _id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  temperature: string;
  followUpDate: string | null;
  callCount: number;
  lastCalledAt: string | null;
  hasPurchased: boolean;
  createdAt: string;
  assignedBy?: {
    firstName: string;
    lastName: string;
  };
}

const LeadQueue: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [disposition, setDisposition] = useState({ 
    status: 'contacted', 
    temperature: 'warm', 
    notes: '', 
    outcome: '', 
    followUpDate: '' 
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTemp, setFilterTemp] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filterStatus) params.status = filterStatus;
      if (filterTemp) params.temperature = filterTemp;
      
      const res = await api.get('/telecaller/leads', { params });
      setLeads(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, filterStatus, filterTemp]);

  const saveDisposition = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/telecaller/leads/${selectedLead?._id}/disposition`, disposition);
      toast.success('Disposition saved successfully!');
      setSelectedLead(null);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save disposition');
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    const map: Record<string, any> = {
      'converted': 'success',
      'interested': 'info',
      'follow_up': 'warning',
      'not_interested': 'danger',
      'lost': 'danger',
      'contacted': 'default',
      'not_contacted': 'default',
    };
    return map[status] || 'default';
  };

  const getTemperatureBadgeVariant = (temp: string) => {
    const map: Record<string, any> = {
      'hot': 'danger',
      'warm': 'warning',
      'cold': 'info',
    };
    return map[temp] || 'info';
  };

  if (loading) return <Loader size={40} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Lead Queue</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Students assigned to you for follow-up
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field w-auto text-sm py-1"
          >
            <option value="">All Status</option>
            <option value="not_contacted">Not Contacted</option>
            <option value="contacted">Contacted</option>
            <option value="interested">Interested</option>
            <option value="follow_up">Follow Up</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
          <select
            value={filterTemp}
            onChange={(e) => setFilterTemp(e.target.value)}
            className="input-field w-auto text-sm py-1"
          >
            <option value="">All Temperature</option>
            <option value="hot">🔥 Hot</option>
            <option value="warm">🟡 Warm</option>
            <option value="cold">❄️ Cold</option>
          </select>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Total Assigned</p>
          <p className="text-xl font-bold">{pagination.total}</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Converted</p>
          <p className="text-xl font-bold text-green-600">
            {leads.filter(l => l.status === 'converted').length}
          </p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="text-xl font-bold text-orange-500">
            {leads.filter(l => l.status === 'not_contacted' || l.status === 'contacted').length}
          </p>
        </div>
        <div className="card text-center py-3">
          <p className="text-xs text-gray-500">Follow-ups Today</p>
          <p className="text-xl font-bold text-blue-600">
            {leads.filter(l => {
              if (!l.followUpDate) return false;
              const today = new Date().toDateString();
              return new Date(l.followUpDate).toDateString() === today;
            }).length}
          </p>
        </div>
      </div>

      {/* Lead List */}
      <div className="space-y-3">
        {leads.length === 0 ? (
          <div className="card text-center py-16">
            <UserCheck size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
            <p className="text-gray-400">No leads assigned to you yet.</p>
            <p className="text-sm text-gray-500">Wait for admin to assign students.</p>
          </div>
        ) : (
          leads.map((lead) => (
            <div key={lead._id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="font-medium">{lead.name}</p>
                  {lead.hasPurchased && (
                    <Badge variant="success" className="text-xs">
                      <CheckCircle size={12} /> Purchased
                    </Badge>
                  )}
                  <Badge variant={getTemperatureBadgeVariant(lead.temperature)} className="text-xs">
                    {lead.temperature === 'hot' ? '🔥' : lead.temperature === 'warm' ? '🟡' : '❄️'} {lead.temperature}
                  </Badge>
                  <Badge variant={getStatusBadgeVariant(lead.status)} className="text-xs">
                    {lead.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mt-1">
                  <span>{lead.phone}</span>
                  <span>•</span>
                  <span className="text-xs">{lead.email}</span>
                  {lead.callCount > 0 && (
                    <>
                      <span>•</span>
                      <span className="text-xs">📞 {lead.callCount} calls</span>
                    </>
                  )}
                  {lead.followUpDate && (
                    <>
                      <span>•</span>
                      <span className="text-xs text-orange-500">
                        <Clock size={12} className="inline" /> Follow-up: {new Date(lead.followUpDate).toLocaleDateString()}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setSelectedLead(lead)}
                  className="btn-primary text-sm flex items-center gap-1 py-1.5 px-3"
                >
                  <Phone size={14} /> Call
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Page {pagination.page} of {pagination.pages} ({pagination.total} total)
          </span>
          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="btn-secondary text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.pages}
              onClick={() => setPage(p => p + 1)}
              className="btn-secondary text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Disposition Modal */}
      <Modal
        isOpen={!!selectedLead}
        onClose={() => {
          setSelectedLead(null);
          setDisposition({ status: 'contacted', temperature: 'warm', notes: '', outcome: '', followUpDate: '' });
        }}
        title={`Call Disposition: ${selectedLead?.name}`}
        size="md"
      >
        {selectedLead && (
          <form onSubmit={saveDisposition} className="space-y-4">
            {/* Lead Info */}
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold">
                  {selectedLead.name?.[0]}
                </div>
                <div>
                  <p className="font-medium">{selectedLead.name}</p>
                  <p className="text-sm text-gray-500">{selectedLead.phone}</p>
                </div>
              </div>
              {selectedLead.callCount > 0 && (
                <p className="text-xs text-gray-400 mt-2">
                  Previous calls: {selectedLead.callCount}
                  {selectedLead.lastCalledAt && ` • Last: ${new Date(selectedLead.lastCalledAt).toLocaleString()}`}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Call Status</label>
                <select
                  value={disposition.status}
                  onChange={(e) => setDisposition({ ...disposition, status: e.target.value })}
                  className="input-field"
                >
                  <option value="contacted">Contacted</option>
                  <option value="interested">Interested</option>
                  <option value="not_interested">Not Interested</option>
                  <option value="follow_up">Follow Up</option>
                  <option value="converted">✅ Converted</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
              <div>
                <label className="label-field">Temperature</label>
                <select
                  value={disposition.temperature}
                  onChange={(e) => setDisposition({ ...disposition, temperature: e.target.value })}
                  className="input-field"
                >
                  <option value="hot">🔥 Hot</option>
                  <option value="warm">🟡 Warm</option>
                  <option value="cold">❄️ Cold</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-field">Call Outcome</label>
              <input
                type="text"
                value={disposition.outcome}
                onChange={(e) => setDisposition({ ...disposition, outcome: e.target.value })}
                placeholder="e.g., Interested in VLSI course"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-field">Notes</label>
              <textarea
                value={disposition.notes}
                onChange={(e) => setDisposition({ ...disposition, notes: e.target.value })}
                placeholder="Summary of the call..."
                className="input-field"
                rows={3}
              />
            </div>

            <div>
              <label className="label-field">Follow-up Date</label>
              <input
                type="datetime-local"
                value={disposition.followUpDate}
                onChange={(e) => setDisposition({ ...disposition, followUpDate: e.target.value })}
                className="input-field"
              />
            </div>

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
              <Phone size={16} /> Save Disposition
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default LeadQueue;