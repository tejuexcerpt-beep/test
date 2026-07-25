// import React, { useEffect, useState } from 'react';
// import { 
//   Plus, 
//   Search, 
//   Filter, 
//   Phone, 
//   Mail, 
//   Calendar, 
//   UserPlus, 
//   CheckCircle, 
//   XCircle, 
//   Clock,
//   ChevronDown,
//   ChevronUp,
//   Eye,
//   MessageSquare,
//   Edit
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import DataTable, { Column } from '../../components/common/DataTable';
// import Badge from '../../components/common/Badge';
// import StatCard from '../../components/common/StatCard';
// import Modal from '../../components/common/Modal';
// import Loader from '../../components/common/Loader';

// interface Lead {
//   _id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phone: string;
//   status: string;
//   temperature: string;
//   source: string;
//   followUpDate: string;
//   callCount: number;
//   createdAt: string;
//   interestedCourse?: { title: string };
//   studentId?: { firstName: string; lastName: string };
//   admissionId?: { firstName: string; lastName: string };
// }

// interface LeadStats {
//   total: number;
//   new: number;
//   contacted: number;
//   followUp: number;
//   interested: number;
//   converted: number;
//   notInterested: number;
//   lost: number;
// }

// const PartnerLeads: React.FC = () => {
//   const [leads, setLeads] = useState<Lead[]>([]);
//   const [stats, setStats] = useState<LeadStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [page, setPage] = useState(1);
//   const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
//   const [search, setSearch] = useState('');
//   const [statusFilter, setStatusFilter] = useState('');
//   const [temperatureFilter, setTemperatureFilter] = useState('');
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showDetailsModal, setShowDetailsModal] = useState(false);
//   const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
//   const [form, setForm] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     phone: '',
//     qualification: '',
//     experience: '',
//     source: 'direct',
//   });

//   const fetchLeads = async () => {
//     setLoading(true);
//     try {
//       const params: any = { page, limit: 20 };
//       if (search) params.search = search;
//       if (statusFilter) params.status = statusFilter;
//       if (temperatureFilter) params.temperature = temperatureFilter;

//       const res = await api.get('/partner/leads', { params });
//       setLeads(res.data.data);
//       setStats(res.data.stats);
//       setPagination(res.data.pagination);
//     } catch (err) {
//       toast.error('Failed to fetch leads');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchLeads();
//   }, [page, statusFilter, temperatureFilter]);

//   const handleSearch = (e: React.FormEvent) => {
//     e.preventDefault();
//     setPage(1);
//     fetchLeads();
//   };

//   const handleCreateLead = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await api.post('/partner/leads', form);
//       toast.success('Lead created successfully!');
//       setShowCreateModal(false);
//       setForm({ firstName: '', lastName: '', email: '', phone: '', qualification: '', experience: '', source: 'direct' });
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to create lead');
//     }
//   };

//   const handleStatusUpdate = async (leadId: string, status: string) => {
//     try {
//       await api.put(`/partner/leads/${leadId}`, { status });
//       toast.success(`Lead marked as ${status}`);
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update status');
//     }
//   };

//   const getStatusBadgeVariant = (status: string): any => {
//     const map: Record<string, any> = {
//       'converted': 'success',
//       'interested': 'info',
//       'follow_up': 'warning',
//       'not_interested': 'danger',
//       'lost': 'danger',
//       'contacted': 'default',
//       'new': 'default',
//     };
//     return map[status] || 'default';
//   };

//   const getTemperatureIcon = (temp: string) => {
//     const map: Record<string, string> = {
//       'hot': '🔥',
//       'warm': '🟡',
//       'cold': '❄️',
//     };
//     return map[temp] || '❄️';
//   };

//   const columns: Column<Lead>[] = [
//     {
//       header: 'Name',
//       accessor: (row) => (
//         <div>
//           <p className="font-medium">{row.firstName} {row.lastName}</p>
//           <p className="text-xs text-gray-500">{row.email}</p>
//         </div>
//       ),
//     },
//     {
//       header: 'Phone',
//       accessor: (row) => row.phone || '—',
//     },
//     {
//       header: 'Status',
//       accessor: (row) => (
//         <div className="space-y-1">
//           <Badge variant={getStatusBadgeVariant(row.status)}>
//             {row.status.replace('_', ' ')}
//           </Badge>
//           <div className="text-xs">
//             {getTemperatureIcon(row.temperature)} {row.temperature}
//           </div>
//         </div>
//       ),
//     },
//     {
//       header: 'Course',
//       accessor: (row) => row.interestedCourse?.title || '—',
//     },
//     {
//       header: 'Calls',
//       accessor: (row) => row.callCount || 0,
//     },
//     {
//       header: 'Follow-up',
//       accessor: (row) => row.followUpDate ? new Date(row.followUpDate).toLocaleDateString() : '—',
//     },
//     {
//       header: 'Actions',
//       accessor: (row) => (
//         <div className="flex items-center gap-1">
//           <button
//             onClick={() => { setSelectedLead(row); setShowDetailsModal(true); }}
//             className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
//           >
//             <Eye size={15} />
//           </button>
//           <select
//             value=""
//             onChange={(e) => {
//               if (e.target.value) {
//                 handleStatusUpdate(row._id, e.target.value);
//                 e.target.value = '';
//               }
//             }}
//             className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
//           >
//             <option value="">Update Status</option>
//             <option value="contacted">Contacted</option>
//             <option value="interested">Interested</option>
//             <option value="follow_up">Follow Up</option>
//             <option value="not_interested">Not Interested</option>
//             <option value="converted">✅ Converted</option>
//             <option value="lost">Lost</option>
//           </select>
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between flex-wrap gap-3">
//         <div>
//           <h1 className="text-2xl font-bold">Lead Management</h1>
//           <p className="text-gray-500 dark:text-gray-400 text-sm">
//             Track and manage all your student enquiries
//           </p>
//         </div>
//         <button
//           onClick={() => setShowCreateModal(true)}
//           className="btn-primary inline-flex items-center gap-2"
//         >
//           <Plus size={18} /> Add Lead
//         </button>
//       </div>

//       {/* Stats */}
//       {stats && (
//         <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
//           <div className="card text-center py-2">
//             <p className="text-xs text-gray-500">Total</p>
//             <p className="text-lg font-bold">{stats.total}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-blue-500">
//             <p className="text-xs text-gray-500">New</p>
//             <p className="text-lg font-bold text-blue-600">{stats.new}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-yellow-500">
//             <p className="text-xs text-gray-500">Follow-up</p>
//             <p className="text-lg font-bold text-yellow-600">{stats.followUp}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-purple-500">
//             <p className="text-xs text-gray-500">Interested</p>
//             <p className="text-lg font-bold text-purple-600">{stats.interested}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-green-500">
//             <p className="text-xs text-gray-500">Converted</p>
//             <p className="text-lg font-bold text-green-600">{stats.converted}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-red-500">
//             <p className="text-xs text-gray-500">Not Interested</p>
//             <p className="text-lg font-bold text-red-600">{stats.notInterested}</p>
//           </div>
//         </div>
//       )}

//       {/* Filters */}
//       <div className="card p-4">
//         <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
//           <div className="relative flex-1 min-w-[200px]">
//             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//             <input
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search by name, email, phone..."
//               className="input-field pl-9"
//             />
//           </div>
//           <select
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value)}
//             className="input-field w-auto min-w-[130px]"
//           >
//             <option value="">All Status</option>
//             <option value="new">New</option>
//             <option value="contacted">Contacted</option>
//             <option value="follow_up">Follow Up</option>
//             <option value="interested">Interested</option>
//             <option value="converted">Converted</option>
//             <option value="not_interested">Not Interested</option>
//             <option value="lost">Lost</option>
//           </select>
//           <select
//             value={temperatureFilter}
//             onChange={(e) => setTemperatureFilter(e.target.value)}
//             className="input-field w-auto min-w-[130px]"
//           >
//             <option value="">All Temperature</option>
//             <option value="hot">🔥 Hot</option>
//             <option value="warm">🟡 Warm</option>
//             <option value="cold">❄️ Cold</option>
//           </select>
//           <button type="submit" className="btn-primary">Search</button>
//         </form>
//       </div>

//       {/* Leads Table */}
//       <DataTable
//         columns={columns}
//         data={leads}
//         loading={loading}
//         pagination={pagination}
//         onPageChange={setPage}
//         emptyMessage="No leads found. Create your first lead!"
//       />

//       {/* Create Lead Modal */}
//       <Modal
//         isOpen={showCreateModal}
//         onClose={() => setShowCreateModal(false)}
//         title="Add New Lead"
//         size="md"
//       >
//         <form onSubmit={handleCreateLead} className="space-y-4">
//           <div className="grid grid-cols-2 gap-3">
//             <div>
//               <label className="label-field">First Name *</label>
//               <input
//                 required
//                 value={form.firstName}
//                 onChange={(e) => setForm({ ...form, firstName: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//             <div>
//               <label className="label-field">Last Name *</label>
//               <input
//                 required
//                 value={form.lastName}
//                 onChange={(e) => setForm({ ...form, lastName: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//           </div>
//           <div>
//             <label className="label-field">Email *</label>
//             <input
//               required
//               type="email"
//               value={form.email}
//               onChange={(e) => setForm({ ...form, email: e.target.value })}
//               className="input-field"
//             />
//           </div>
//           <div>
//             <label className="label-field">Phone *</label>
//             <input
//               required
//               value={form.phone}
//               onChange={(e) => setForm({ ...form, phone: e.target.value })}
//               className="input-field"
//             />
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div>
//               <label className="label-field">Qualification</label>
//               <input
//                 value={form.qualification}
//                 onChange={(e) => setForm({ ...form, qualification: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//             <div>
//               <label className="label-field">Experience (years)</label>
//               <input
//                 type="number"
//                 value={form.experience}
//                 onChange={(e) => setForm({ ...form, experience: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//           </div>
//           <div>
//             <label className="label-field">Source</label>
//             <select
//               value={form.source}
//               onChange={(e) => setForm({ ...form, source: e.target.value })}
//               className="input-field"
//             >
//               <option value="direct">Direct</option>
//               <option value="website">Website</option>
//               <option value="referral">Referral</option>
//               <option value="social">Social Media</option>
//               <option value="campaign">Campaign</option>
//             </select>
//           </div>
//           <button type="submit" className="btn-primary w-full">
//             Create Lead
//           </button>
//         </form>
//       </Modal>

//       {/* Lead Details Modal */}
//       <Modal
//         isOpen={showDetailsModal}
//         onClose={() => { setShowDetailsModal(false); setSelectedLead(null); }}
//         title={`Lead: ${selectedLead?.firstName} ${selectedLead?.lastName}`}
//         size="lg"
//       >
//         {selectedLead && (
//           <div className="space-y-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <p className="text-xs text-gray-500">Name</p>
//                 <p className="font-medium">{selectedLead.firstName} {selectedLead.lastName}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Email</p>
//                 <p className="font-medium">{selectedLead.email}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Phone</p>
//                 <p className="font-medium">{selectedLead.phone}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Status</p>
//                 <Badge variant={getStatusBadgeVariant(selectedLead.status)}>
//                   {selectedLead.status.replace('_', ' ')}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Temperature</p>
//                 <p>{getTemperatureIcon(selectedLead.temperature)} {selectedLead.temperature}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Calls</p>
//                 <p>{selectedLead.callCount}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Created</p>
//                 <p>{new Date(selectedLead.createdAt).toLocaleDateString()}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Follow-up</p>
//                 <p>{selectedLead.followUpDate ? new Date(selectedLead.followUpDate).toLocaleDateString() : '—'}</p>
//               </div>
//             </div>
//             <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
//               <div className="flex gap-2">
//                 <button className="btn-primary text-sm flex-1">Call Now</button>
//                 <button className="btn-secondary text-sm flex-1">Send Email</button>
//                 <button className="btn-secondary text-sm flex-1">Add Note</button>
//               </div>
//             </div>
//           </div>
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default PartnerLeads;














//////////

import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  Calendar, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  Clock,
  ChevronDown,
  ChevronUp,
  Eye,
  MessageSquare,
  Edit,
  Key
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

interface Lead {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  temperature: string;
  source: string;
  followUpDate: string;
  callCount: number;
  createdAt: string;
  interestedCourse?: { title: string };
  studentId?: { firstName: string; lastName: string };
  admissionId?: { firstName: string; lastName: string };
}

interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  followUp: number;
  interested: number;
  converted: number;
  notInterested: number;
  lost: number;
}

const PartnerLeads: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [temperatureFilter, setTemperatureFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    qualification: '',
    experience: '',
    source: 'direct',
  });

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (temperatureFilter) params.temperature = temperatureFilter;

      const res = await api.get('/partner/leads', { params });
      setLeads(res.data.data);
      setStats(res.data.stats);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, statusFilter, temperatureFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password
    if (!form.password || form.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    try {
      await api.post('/partner/leads', form);
      toast.success('Lead created successfully!');
      setShowCreateModal(false);
      setForm({ 
        firstName: '', 
        lastName: '', 
        email: '', 
        phone: '', 
        password: '',
        qualification: '', 
        experience: '', 
        source: 'direct' 
      });
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    }
  };

  const handleStatusUpdate = async (leadId: string, status: string) => {
    try {
      await api.put(`/partner/leads/${leadId}`, { status });
      toast.success(`Lead marked as ${status}`);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusBadgeVariant = (status: string): any => {
    const map: Record<string, any> = {
      'converted': 'success',
      'interested': 'info',
      'follow_up': 'warning',
      'not_interested': 'danger',
      'lost': 'danger',
      'contacted': 'default',
      'new': 'default',
    };
    return map[status] || 'default';
  };

  const getTemperatureIcon = (temp: string) => {
    const map: Record<string, string> = {
      'hot': '🔥',
      'warm': '🟡',
      'cold': '❄️',
    };
    return map[temp] || '❄️';
  };

  // Generate random password
  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm({ ...form, password });
  };

  const columns: Column<Lead>[] = [
    {
      header: 'Name',
      accessor: (row) => (
        <div>
          <p className="font-medium">{row.firstName} {row.lastName}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      ),
    },
    {
      header: 'Phone',
      accessor: (row) => row.phone || '—',
    },
    {
      header: 'Status',
      accessor: (row) => (
        <div className="space-y-1">
          <Badge variant={getStatusBadgeVariant(row.status)}>
            {row.status.replace('_', ' ')}
          </Badge>
          <div className="text-xs">
            {getTemperatureIcon(row.temperature)} {row.temperature}
          </div>
        </div>
      ),
    },
    {
      header: 'Course',
      accessor: (row) => row.interestedCourse?.title || '—',
    },
    {
      header: 'Calls',
      accessor: (row) => row.callCount || 0,
    },
    {
      header: 'Follow-up',
      accessor: (row) => row.followUpDate ? new Date(row.followUpDate).toLocaleDateString() : '—',
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setSelectedLead(row); setShowDetailsModal(true); }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                handleStatusUpdate(row._id, e.target.value);
                e.target.value = '';
              }
            }}
            className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <option value="">Update Status</option>
            <option value="contacted">Contacted</option>
            <option value="interested">Interested</option>
            <option value="follow_up">Follow Up</option>
            <option value="not_interested">Not Interested</option>
            <option value="converted">✅ Converted</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Lead Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track and manage all your student enquiries
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Add Lead
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <div className="card text-center py-2">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-lg font-bold">{stats.total}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-blue-500">
            <p className="text-xs text-gray-500">New</p>
            <p className="text-lg font-bold text-blue-600">{stats.new}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-yellow-500">
            <p className="text-xs text-gray-500">Follow-up</p>
            <p className="text-lg font-bold text-yellow-600">{stats.followUp}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-purple-500">
            <p className="text-xs text-gray-500">Interested</p>
            <p className="text-lg font-bold text-purple-600">{stats.interested}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-green-500">
            <p className="text-xs text-gray-500">Converted</p>
            <p className="text-lg font-bold text-green-600">{stats.converted}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-red-500">
            <p className="text-xs text-gray-500">Not Interested</p>
            <p className="text-lg font-bold text-red-600">{stats.notInterested}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="follow_up">Follow Up</option>
            <option value="interested">Interested</option>
            <option value="converted">Converted</option>
            <option value="not_interested">Not Interested</option>
            <option value="lost">Lost</option>
          </select>
          <select
            value={temperatureFilter}
            onChange={(e) => setTemperatureFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Temperature</option>
            <option value="hot">🔥 Hot</option>
            <option value="warm">🟡 Warm</option>
            <option value="cold">❄️ Cold</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* Leads Table */}
      <DataTable
        columns={columns}
        data={leads}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No leads found. Create your first lead!"
      />

      {/* Create Lead Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Lead"
        size="md"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">First Name *</label>
              <input
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Last Name *</label>
              <input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Phone *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          
          {/* ============================================
              PASSWORD FIELD - NEW
              ============================================ */}
          <div>
            <div className="flex items-center justify-between">
              <label className="label-field">Password *</label>
              <button
                type="button"
                onClick={generatePassword}
                className="text-xs text-primary-600 hover:underline"
              >
                Generate Password
              </button>
            </div>
            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field pr-10"
                placeholder="Min 6 characters"
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Key size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Student will use this password to login after conversion
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Qualification</label>
              <input
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Experience (years)</label>
              <input
                type="number"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Source</label>
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className="input-field"
            >
              <option value="direct">Direct</option>
              <option value="website">Website</option>
              <option value="referral">Referral</option>
              <option value="social">Social Media</option>
              <option value="campaign">Campaign</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">
            Create Lead
          </button>
        </form>
      </Modal>

      {/* Lead Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => { setShowDetailsModal(false); setSelectedLead(null); }}
        title={`Lead: ${selectedLead?.firstName} ${selectedLead?.lastName}`}
        size="lg"
      >
        {selectedLead && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-medium">{selectedLead.firstName} {selectedLead.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{selectedLead.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-medium">{selectedLead.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadgeVariant(selectedLead.status)}>
                  {selectedLead.status.replace('_', ' ')}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Temperature</p>
                <p>{getTemperatureIcon(selectedLead.temperature)} {selectedLead.temperature}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Calls</p>
                <p>{selectedLead.callCount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p>{new Date(selectedLead.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Follow-up</p>
                <p>{selectedLead.followUpDate ? new Date(selectedLead.followUpDate).toLocaleDateString() : '—'}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
              <div className="flex gap-2">
                <button className="btn-primary text-sm flex-1">Call Now</button>
                <button className="btn-secondary text-sm flex-1">Send Email</button>
                <button className="btn-secondary text-sm flex-1">Add Note</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PartnerLeads;