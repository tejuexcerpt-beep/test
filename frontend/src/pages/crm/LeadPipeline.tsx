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
//   Edit,
//   Trash2,
//   UserCheck,
//   UserX,
//   TrendingUp,
//   MoreVertical,
//   Move,
//   RefreshCw
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Modal from '../../components/common/Modal';
// import Badge from '../../components/common/Badge';
// import Loader from '../../components/common/Loader';
// import StatCard from '../../components/common/StatCard';

// const STAGES = [
//   { id: 'new', label: 'New', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-300' },
//   { id: 'contacted', label: 'Contacted', color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300' },
//   { id: 'follow_up', label: 'Follow Up', color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-300' },
//   { id: 'interested', label: 'Interested', color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-300' },
//   { id: 'converted', label: '✅ Converted', color: 'bg-green-50 dark:bg-green-900/20 border-green-300' },
//   { id: 'lost', label: '❌ Lost', color: 'bg-red-50 dark:bg-red-900/20 border-red-300' },
// ];

// const STAGE_COLORS: Record<string, string> = {
//   new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
//   contacted: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
//   follow_up: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
//   interested: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
//   converted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
//   lost: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
// };

// interface Lead {
//   _id: string;
//   name: string;
//   phone: string;
//   email: string;
//   source: string;
//   status: string;
//   temperature: string;
//   score: number;
//   interestedCourses: any[];
//   assignedTo: any;
//   followUpDate: string;
//   createdAt: string;
//   notes: any[];
//   activities: any[];
// }

// interface LeadStats {
//   total: number;
//   new: number;
//   contacted: number;
//   followUp: number;
//   interested: number;
//   converted: number;
//   lost: number;
// }

// const LeadPipeline: React.FC = () => {
//   const [leads, setLeads] = useState<Lead[]>([]);
//   const [stats, setStats] = useState<LeadStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showDetailsModal, setShowDetailsModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
//   const [search, setSearch] = useState('');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [page, setPage] = useState(1);
//   const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

//   // Form states
//   const [form, setForm] = useState({
//     name: '',
//     phone: '',
//     email: '',
//     source: 'manual',
//     status: 'new',
//     temperature: 'cold',
//   });

//   const [editForm, setEditForm] = useState({
//     name: '',
//     phone: '',
//     email: '',
//     source: 'manual',
//     status: 'new',
//     temperature: 'cold',
//     notes: '',
//   });

//   const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
//   const [draggedStage, setDraggedStage] = useState<string | null>(null);

//   const fetchLeads = async () => {
//     setLoading(true);
//     try {
//       const params: any = { page, limit: 100 };
//       if (searchTerm) params.search = searchTerm;
      
//       const res = await api.get('/crm/leads', { params });
//       setLeads(res.data.data);
//       setStats(res.data.stats || {});
//       setPagination(res.data.pagination);
//     } catch (err) {
//       toast.error('Failed to fetch leads');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchLeads();
//   }, [page, searchTerm]);

//   const handleSearch = (e: React.FormEvent) => {
//     e.preventDefault();
//     setPage(1);
//     fetchLeads();
//   };

//   const handleCreateLead = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await api.post('/crm/leads', form);
//       toast.success('Lead created successfully!');
//       setShowCreateModal(false);
//       setForm({ name: '', phone: '', email: '', source: 'manual', status: 'new', temperature: 'cold' });
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to create lead');
//     }
//   };

//   const handleUpdateLead = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedLead) return;
//     try {
//       await api.put(`/crm/leads/${selectedLead._id}`, editForm);
//       toast.success('Lead updated successfully!');
//       setShowEditModal(false);
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update lead');
//     }
//   };

//   const handleStatusChange = async (leadId: string, newStatus: string) => {
//     try {
//       await api.put(`/crm/leads/${leadId}`, { status: newStatus });
//       toast.success(`Lead moved to ${newStatus.replace('_', ' ')}`);
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update status');
//     }
//   };

//   const handleDeleteLead = async (leadId: string) => {
//     if (!confirm('Are you sure you want to delete this lead?')) return;
//     try {
//       await api.delete(`/crm/leads/${leadId}`);
//       toast.success('Lead deleted successfully');
//       fetchLeads();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to delete lead');
//     }
//   };

//   const handleDragStart = (e: React.DragEvent, leadId: string, currentStage: string) => {
//     setDraggedLeadId(leadId);
//     setDraggedStage(currentStage);
//     e.dataTransfer.effectAllowed = 'move';
//   };

//   const handleDragOver = (e: React.DragEvent) => {
//     e.preventDefault();
//     e.dataTransfer.dropEffect = 'move';
//   };

//   const handleDrop = (e: React.DragEvent, targetStage: string) => {
//     e.preventDefault();
//     if (draggedLeadId && draggedStage !== targetStage) {
//       handleStatusChange(draggedLeadId, targetStage);
//     }
//     setDraggedLeadId(null);
//     setDraggedStage(null);
//   };

//   const getTemperatureBadge = (temp: string) => {
//     const map: Record<string, any> = {
//       'hot': { variant: 'danger', label: '🔥 Hot' },
//       'warm': { variant: 'warning', label: '🟡 Warm' },
//       'cold': { variant: 'info', label: '❄️ Cold' },
//     };
//     return map[temp] || map['cold'];
//   };

//   const getStatusBadge = (status: string) => {
//     const map: Record<string, any> = {
//       'new': { variant: 'default', label: 'New' },
//       'contacted': { variant: 'info', label: 'Contacted' },
//       'follow_up': { variant: 'warning', label: 'Follow Up' },
//       'interested': { variant: 'primary', label: 'Interested' },
//       'converted': { variant: 'success', label: '✅ Converted' },
//       'lost': { variant: 'danger', label: '❌ Lost' },
//     };
//     return map[status] || map['new'];
//   };

//   const getLeadsByStage = (stage: string) => {
//     return leads.filter(l => l.status === stage);
//   };

//   if (loading) return <Loader size={48} />;

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between flex-wrap gap-3">
//         <div>
//           <h1 className="text-2xl font-bold flex items-center gap-2">
//             <TrendingUp size={24} className="text-primary-600" />
//             Lead Pipeline
//           </h1>
//           <p className="text-gray-500 dark:text-gray-400 text-sm">
//             Track and manage your leads through the sales pipeline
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
//         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
//           <div className="card text-center py-2">
//             <p className="text-xs text-gray-500">Total</p>
//             <p className="text-lg font-bold">{stats.total || 0}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-blue-500">
//             <p className="text-xs text-gray-500">New</p>
//             <p className="text-lg font-bold text-blue-600">{stats.new || 0}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-yellow-500">
//             <p className="text-xs text-gray-500">Follow-up</p>
//             <p className="text-lg font-bold text-yellow-600">{stats.followUp || 0}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-purple-500">
//             <p className="text-xs text-gray-500">Interested</p>
//             <p className="text-lg font-bold text-purple-600">{stats.interested || 0}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-green-500">
//             <p className="text-xs text-gray-500">Converted</p>
//             <p className="text-lg font-bold text-green-600">{stats.converted || 0}</p>
//           </div>
//           <div className="card text-center py-2 border-l-4 border-red-500">
//             <p className="text-xs text-gray-500">Lost</p>
//             <p className="text-lg font-bold text-red-600">{stats.lost || 0}</p>
//           </div>
//         </div>
//       )}

//       {/* Search */}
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
//           <button type="submit" className="btn-primary">Search</button>
//           <button 
//             type="button" 
//             onClick={() => { setSearch(''); setSearchTerm(''); setPage(1); fetchLeads(); }}
//             className="btn-secondary flex items-center gap-1"
//           >
//             <RefreshCw size={16} /> Reset
//           </button>
//         </form>
//       </div>

//       {/* Pipeline Kanban */}
//       <div className="overflow-x-auto pb-4">
//         <div className="flex gap-4 min-w-max" style={{ minWidth: '100%' }}>
//           {STAGES.map((stage) => {
//             const stageLeads = getLeadsByStage(stage.id);
//             return (
//               <div
//                 key={stage.id}
//                 className="w-72 flex-shrink-0"
//                 onDragOver={handleDragOver}
//                 onDrop={(e) => handleDrop(e, stage.id)}
//               >
//                 <div className={`rounded-lg px-3 py-2 mb-2 border-2 ${stage.color}`}>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-semibold">
//                       {stage.label}
//                     </span>
//                     <Badge variant="default" className="text-xs">
//                       {stageLeads.length}
//                     </Badge>
//                   </div>
//                 </div>
                
//                 <div className="space-y-2 min-h-[100px]">
//                   {stageLeads.length === 0 ? (
//                     <div className="text-center py-4 text-xs text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
//                       Drop leads here
//                     </div>
//                   ) : (
//                     stageLeads.map((lead) => {
//                       const tempBadge = getTemperatureBadge(lead.temperature);
//                       const statusBadge = getStatusBadge(lead.status);
                      
//                       return (
//                         <div
//                           key={lead._id}
//                           className="card p-3 cursor-grab hover:shadow-md transition-shadow relative group"
//                           draggable
//                           onDragStart={(e) => handleDragStart(e, lead._id, lead.status)}
//                           onClick={() => { setSelectedLead(lead); setShowDetailsModal(true); }}
//                         >
//                           <div className="flex items-start justify-between">
//                             <div className="flex-1 min-w-0">
//                               <p className="font-medium text-sm truncate">{lead.name}</p>
//                               <p className="text-xs text-gray-500 truncate">{lead.phone}</p>
//                             </div>
//                             <div className="flex items-center gap-1 flex-shrink-0">
//                               <Badge variant={tempBadge.variant as any} className="text-xs">
//                                 {tempBadge.label}
//                               </Badge>
//                             </div>
//                           </div>
                          
//                           <div className="flex items-center justify-between mt-2">
//                             <div className="flex items-center gap-2">
//                               <span className="text-xs text-gray-400">{lead.source}</span>
//                               {lead.followUpDate && (
//                                 <span className="text-xs text-orange-500 flex items-center gap-1">
//                                   <Clock size={12} />
//                                   {new Date(lead.followUpDate).toLocaleDateString()}
//                                 </span>
//                               )}
//                             </div>
//                             <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
//                               <button
//                                 onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); setEditForm({ ...lead, notes: lead.notes?.[0]?.content || '' }); setShowEditModal(true); }}
//                                 className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
//                               >
//                                 <Edit size={14} className="text-gray-400 hover:text-primary-600" />
//                               </button>
//                               <button
//                                 onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead._id); }}
//                                 className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
//                               >
//                                 <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
//                               </button>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>

//       {/* Create Lead Modal */}
//       <Modal
//         isOpen={showCreateModal}
//         onClose={() => setShowCreateModal(false)}
//         title="Add New Lead"
//         size="md"
//       >
//         <form onSubmit={handleCreateLead} className="space-y-4">
//           <div>
//             <label className="label-field">Full Name *</label>
//             <input
//               required
//               value={form.name}
//               onChange={(e) => setForm({ ...form, name: e.target.value })}
//               className="input-field"
//               placeholder="Enter full name"
//             />
//           </div>
//           <div>
//             <label className="label-field">Phone *</label>
//             <input
//               required
//               value={form.phone}
//               onChange={(e) => setForm({ ...form, phone: e.target.value })}
//               className="input-field"
//               placeholder="Enter phone number"
//             />
//           </div>
//           <div>
//             <label className="label-field">Email</label>
//             <input
//               type="email"
//               value={form.email}
//               onChange={(e) => setForm({ ...form, email: e.target.value })}
//               className="input-field"
//               placeholder="Enter email address"
//             />
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div>
//               <label className="label-field">Source</label>
//               <select
//                 value={form.source}
//                 onChange={(e) => setForm({ ...form, source: e.target.value })}
//                 className="input-field"
//               >
//                 <option value="manual">Manual</option>
//                 <option value="website">Website</option>
//                 <option value="referral">Referral</option>
//                 <option value="social_media">Social Media</option>
//                 <option value="ad">Advertisement</option>
//                 <option value="walk_in">Walk-in</option>
//                 <option value="webinar">Webinar</option>
//               </select>
//             </div>
//             <div>
//               <label className="label-field">Temperature</label>
//               <select
//                 value={form.temperature}
//                 onChange={(e) => setForm({ ...form, temperature: e.target.value })}
//                 className="input-field"
//               >
//                 <option value="hot">🔥 Hot</option>
//                 <option value="warm">🟡 Warm</option>
//                 <option value="cold">❄️ Cold</option>
//               </select>
//             </div>
//           </div>
//           <button type="submit" className="btn-primary w-full">
//             <UserPlus size={16} className="inline mr-2" /> Create Lead
//           </button>
//         </form>
//       </Modal>

//       {/* Edit Lead Modal */}
//       <Modal
//         isOpen={showEditModal}
//         onClose={() => setShowEditModal(false)}
//         title="Edit Lead"
//         size="md"
//       >
//         {selectedLead && (
//           <form onSubmit={handleUpdateLead} className="space-y-4">
//             <div>
//               <label className="label-field">Full Name *</label>
//               <input
//                 required
//                 value={editForm.name}
//                 onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//             <div>
//               <label className="label-field">Phone *</label>
//               <input
//                 required
//                 value={editForm.phone}
//                 onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//             <div>
//               <label className="label-field">Email</label>
//               <input
//                 type="email"
//                 value={editForm.email}
//                 onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
//                 className="input-field"
//               />
//             </div>
//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <label className="label-field">Status</label>
//                 <select
//                   value={editForm.status}
//                   onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
//                   className="input-field"
//                 >
//                   {STAGES.map((s) => (
//                     <option key={s.id} value={s.id}>{s.label}</option>
//                   ))}
//                 </select>
//               </div>
//               <div>
//                 <label className="label-field">Temperature</label>
//                 <select
//                   value={editForm.temperature}
//                   onChange={(e) => setEditForm({ ...editForm, temperature: e.target.value })}
//                   className="input-field"
//                 >
//                   <option value="hot">🔥 Hot</option>
//                   <option value="warm">🟡 Warm</option>
//                   <option value="cold">❄️ Cold</option>
//                 </select>
//               </div>
//             </div>
//             <div>
//               <label className="label-field">Notes</label>
//               <textarea
//                 value={editForm.notes}
//                 onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
//                 className="input-field"
//                 rows={3}
//                 placeholder="Add notes about this lead..."
//               />
//             </div>
//             <button type="submit" className="btn-primary w-full">
//               Update Lead
//             </button>
//           </form>
//         )}
//       </Modal>

//       {/* Lead Details Modal */}
//       <Modal
//         isOpen={showDetailsModal}
//         onClose={() => { setShowDetailsModal(false); setSelectedLead(null); }}
//         title="Lead Details"
//         size="lg"
//       >
//         {selectedLead && (
//           <div className="space-y-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <p className="text-xs text-gray-500">Name</p>
//                 <p className="font-medium text-lg">{selectedLead.name}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Phone</p>
//                 <p className="font-medium">{selectedLead.phone}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Email</p>
//                 <p className="font-medium">{selectedLead.email || '—'}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Source</p>
//                 <p className="font-medium">{selectedLead.source}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Status</p>
//                 <Badge variant={getStatusBadge(selectedLead.status).variant as any}>
//                   {getStatusBadge(selectedLead.status).label}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Temperature</p>
//                 <Badge variant={getTemperatureBadge(selectedLead.temperature).variant as any}>
//                   {getTemperatureBadge(selectedLead.temperature).label}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Created</p>
//                 <p className="text-sm">{new Date(selectedLead.createdAt).toLocaleDateString()}</p>
//               </div>
//               {selectedLead.followUpDate && (
//                 <div>
//                   <p className="text-xs text-gray-500">Follow-up Date</p>
//                   <p className="text-sm text-orange-500">{new Date(selectedLead.followUpDate).toLocaleDateString()}</p>
//                 </div>
//               )}
//             </div>

//             {/* Notes */}
//             {selectedLead.notes && selectedLead.notes.length > 0 && (
//               <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
//                 <h4 className="font-semibold text-sm mb-2">Notes</h4>
//                 <div className="space-y-2">
//                   {selectedLead.notes.map((note: any, i: number) => (
//                     <div key={i} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-sm">
//                       {note.content}
//                       <p className="text-xs text-gray-400 mt-1">
//                         {note.createdBy?.firstName} {note.createdBy?.lastName} • {new Date(note.createdAt).toLocaleDateString()}
//                       </p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Activities */}
//             {selectedLead.activities && selectedLead.activities.length > 0 && (
//               <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
//                 <h4 className="font-semibold text-sm mb-2">Activity History</h4>
//                 <div className="space-y-2">
//                   {selectedLead.activities.map((activity: any, i: number) => (
//                     <div key={i} className="flex items-center gap-3 text-sm py-1 border-b border-gray-50 dark:border-gray-800/50">
//                       <span className={`px-2 py-0.5 rounded text-xs ${
//                         activity.type === 'call' ? 'bg-green-100 text-green-700' :
//                         activity.type === 'email' ? 'bg-blue-100 text-blue-700' :
//                         activity.type === 'meeting' ? 'bg-purple-100 text-purple-700' :
//                         'bg-gray-100 text-gray-700'
//                       }`}>
//                         {activity.type}
//                       </span>
//                       <span className="text-gray-600 dark:text-gray-400">{activity.description}</span>
//                       <span className="text-xs text-gray-400 ml-auto">
//                         {new Date(activity.createdAt).toLocaleDateString()}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
//               <button
//                 onClick={() => {
//                   setEditForm({
//                     ...selectedLead,
//                     notes: selectedLead.notes?.[0]?.content || '',
//                   });
//                   setShowDetailsModal(false);
//                   setShowEditModal(true);
//                 }}
//                 className="btn-secondary text-sm flex-1"
//               >
//                 <Edit size={16} className="inline mr-1" /> Edit
//               </button>
//               <button
//                 onClick={() => {
//                   const newStatus = selectedLead.status === 'converted' ? 'new' : 'converted';
//                   handleStatusChange(selectedLead._id, newStatus);
//                   setShowDetailsModal(false);
//                 }}
//                 className={`btn-${selectedLead.status === 'converted' ? 'secondary' : 'primary'} text-sm flex-1`}
//               >
//                 {selectedLead.status === 'converted' ? '↩️ Revert' : '✅ Mark Converted'}
//               </button>
//             </div>
//           </div>
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default LeadPipeline;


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
  Trash2,
  UserCheck,
  UserX,
  TrendingUp,
  MoreVertical,
  Move,
  RefreshCw,
  Copy,
  EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';

const STAGES = [
  { id: 'new', label: 'New', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-300' },
  { id: 'contacted', label: 'Contacted', color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300' },
  { id: 'follow_up', label: 'Follow Up', color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-300' },
  { id: 'interested', label: 'Interested', color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-300' },
  { id: 'converted', label: '✅ Converted', color: 'bg-green-50 dark:bg-green-900/20 border-green-300' },
  { id: 'lost', label: '❌ Lost', color: 'bg-red-50 dark:bg-red-900/20 border-red-300' },
];

const STAGE_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  contacted: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  follow_up: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  interested: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  converted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  lost: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

interface Lead {
  _id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  status: string;
  temperature: string;
  score: number;
  interestedCourses: any[];
  assignedTo: any;
  followUpDate: string;
  createdAt: string;
  notes: any[];
  activities: any[];
}

interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  followUp: number;
  interested: number;
  converted: number;
  lost: number;
}

const LeadPipeline: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [search, setSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Password related states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [convertedPassword, setConvertedPassword] = useState<string | null>(null);
  const [convertedLeadName, setConvertedLeadName] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    source: 'manual',
    status: 'new',
    temperature: 'cold',
  });

  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    source: 'manual',
    status: 'new',
    temperature: 'cold',
    notes: '',
  });

  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [draggedStage, setDraggedStage] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 100 };
      if (searchTerm) params.search = searchTerm;
      
      const res = await api.get('/crm/leads', { params });
      setLeads(res.data.data);
      setStats(res.data.stats || {});
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, searchTerm]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/crm/leads', form);
      toast.success('Lead created successfully!');
      setShowCreateModal(false);
      setForm({ name: '', phone: '', email: '', source: 'manual', status: 'new', temperature: 'cold' });
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    }
  };

  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    try {
      await api.put(`/crm/leads/${selectedLead._id}`, editForm);
      toast.success('Lead updated successfully!');
      setShowEditModal(false);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update lead');
    }
  };

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    try {
      const response = await api.put(`/crm/leads/${leadId}`, { status: newStatus });
      
      // Check if password was generated (conversion happened)
      if (response.data.generatedPassword) {
        const lead = leads.find(l => l._id === leadId);
        setConvertedPassword(response.data.generatedPassword);
        setConvertedLeadName(lead?.name || 'Student');
        setShowPasswordModal(true);
        toast.success('🎉 Lead converted successfully! Password generated.');
      } else {
        toast.success(`Lead moved to ${newStatus.replace('_', ' ')}`);
      }
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await api.delete(`/crm/leads/${leadId}`);
      toast.success('Lead deleted successfully');
      fetchLeads();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete lead');
    }
  };

  const handleDragStart = (e: React.DragEvent, leadId: string, currentStage: string) => {
    setDraggedLeadId(leadId);
    setDraggedStage(currentStage);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    if (draggedLeadId && draggedStage !== targetStage) {
      handleStatusChange(draggedLeadId, targetStage);
    }
    setDraggedLeadId(null);
    setDraggedStage(null);
  };

  const getTemperatureBadge = (temp: string) => {
    const map: Record<string, any> = {
      'hot': { variant: 'danger', label: '🔥 Hot' },
      'warm': { variant: 'warning', label: '🟡 Warm' },
      'cold': { variant: 'info', label: '❄️ Cold' },
    };
    return map[temp] || map['cold'];
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'new': { variant: 'default', label: 'New' },
      'contacted': { variant: 'info', label: 'Contacted' },
      'follow_up': { variant: 'warning', label: 'Follow Up' },
      'interested': { variant: 'primary', label: 'Interested' },
      'converted': { variant: 'success', label: '✅ Converted' },
      'lost': { variant: 'danger', label: '❌ Lost' },
    };
    return map[status] || map['new'];
  };

  const getLeadsByStage = (stage: string) => {
    return leads.filter(l => l.status === stage);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Password copied to clipboard!');
  };

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp size={24} className="text-primary-600" />
            Lead Pipeline
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track and manage your leads through the sales pipeline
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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="card text-center py-2">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-lg font-bold">{stats.total || 0}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-blue-500">
            <p className="text-xs text-gray-500">New</p>
            <p className="text-lg font-bold text-blue-600">{stats.new || 0}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-yellow-500">
            <p className="text-xs text-gray-500">Follow-up</p>
            <p className="text-lg font-bold text-yellow-600">{stats.followUp || 0}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-purple-500">
            <p className="text-xs text-gray-500">Interested</p>
            <p className="text-lg font-bold text-purple-600">{stats.interested || 0}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-green-500">
            <p className="text-xs text-gray-500">Converted</p>
            <p className="text-lg font-bold text-green-600">{stats.converted || 0}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-red-500">
            <p className="text-xs text-gray-500">Lost</p>
            <p className="text-lg font-bold text-red-600">{stats.lost || 0}</p>
          </div>
        </div>
      )}

      {/* Search */}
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
          <button type="submit" className="btn-primary">Search</button>
          <button 
            type="button" 
            onClick={() => { setSearch(''); setSearchTerm(''); setPage(1); fetchLeads(); }}
            className="btn-secondary flex items-center gap-1"
          >
            <RefreshCw size={16} /> Reset
          </button>
        </form>
      </div>

      {/* Pipeline Kanban */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max" style={{ minWidth: '100%' }}>
          {STAGES.map((stage) => {
            const stageLeads = getLeadsByStage(stage.id);
            return (
              <div
                key={stage.id}
                className="w-72 flex-shrink-0"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage.id)}
              >
                <div className={`rounded-lg px-3 py-2 mb-2 border-2 ${stage.color}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      {stage.label}
                    </span>
                    <span className="text-xs">
                      <Badge variant="default">{stageLeads.length}</Badge>
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2 min-h-[100px]">
                  {stageLeads.length === 0 ? (
                    <div className="text-center py-4 text-xs text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                      Drop leads here
                    </div>
                  ) : (
                    stageLeads.map((lead) => {
                      const tempBadge = getTemperatureBadge(lead.temperature);
                      const statusBadge = getStatusBadge(lead.status);
                      
                      return (
                        <div
                          key={lead._id}
                          className="card p-3 cursor-grab hover:shadow-md transition-shadow relative group"
                          draggable
                          onDragStart={(e) => handleDragStart(e, lead._id, lead.status)}
                          onClick={() => { setSelectedLead(lead); setShowDetailsModal(true); }}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{lead.name}</p>
                              <p className="text-xs text-gray-500 truncate">{lead.phone}</p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span className="text-xs">
                                <Badge variant={tempBadge.variant as any}>{tempBadge.label}</Badge>
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">{lead.source}</span>
                              {lead.followUpDate && (
                                <span className="text-xs text-orange-500 flex items-center gap-1">
                                  <Clock size={12} />
                                  {new Date(lead.followUpDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); setEditForm({ ...lead, notes: lead.notes?.[0]?.content || '' }); setShowEditModal(true); }}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                              >
                                <Edit size={14} className="text-gray-400 hover:text-primary-600" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead._id); }}
                                className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                              >
                                <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Lead Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Lead"
        size="md"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div>
            <label className="label-field">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="Enter full name"
            />
          </div>
          <div>
            <label className="label-field">Phone *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="Enter phone number"
            />
          </div>
          <div>
            <label className="label-field">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
              placeholder="Enter email address"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Source</label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="input-field"
              >
                <option value="manual">Manual</option>
                <option value="website">Website</option>
                <option value="referral">Referral</option>
                <option value="social_media">Social Media</option>
                <option value="ad">Advertisement</option>
                <option value="walk_in">Walk-in</option>
                <option value="webinar">Webinar</option>
              </select>
            </div>
            <div>
              <label className="label-field">Temperature</label>
              <select
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                className="input-field"
              >
                <option value="hot">🔥 Hot</option>
                <option value="warm">🟡 Warm</option>
                <option value="cold">❄️ Cold</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">
            <UserPlus size={16} className="inline mr-2" /> Create Lead
          </button>
        </form>
      </Modal>

      {/* Edit Lead Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Lead"
        size="md"
      >
        {selectedLead && (
          <form onSubmit={handleUpdateLead} className="space-y-4">
            <div>
              <label className="label-field">Full Name *</label>
              <input
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Phone *</label>
              <input
                required
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="input-field"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-field">Temperature</label>
                <select
                  value={editForm.temperature}
                  onChange={(e) => setEditForm({ ...editForm, temperature: e.target.value })}
                  className="input-field"
                >
                  <option value="hot">🔥 Hot</option>
                  <option value="warm">🟡 Warm</option>
                  <option value="cold">❄️ Cold</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label-field">Notes</label>
              <textarea
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Add notes about this lead..."
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Update Lead
            </button>
          </form>
        )}
      </Modal>

      {/* Lead Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => { setShowDetailsModal(false); setSelectedLead(null); }}
        title="Lead Details"
        size="lg"
      >
        {selectedLead && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-medium text-lg">{selectedLead.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-medium">{selectedLead.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{selectedLead.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Source</p>
                <p className="font-medium">{selectedLead.source}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadge(selectedLead.status).variant as any}>
                  {getStatusBadge(selectedLead.status).label}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Temperature</p>
                <Badge variant={getTemperatureBadge(selectedLead.temperature).variant as any}>
                  {getTemperatureBadge(selectedLead.temperature).label}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p className="text-sm">{new Date(selectedLead.createdAt).toLocaleDateString()}</p>
              </div>
              {selectedLead.followUpDate && (
                <div>
                  <p className="text-xs text-gray-500">Follow-up Date</p>
                  <p className="text-sm text-orange-500">{new Date(selectedLead.followUpDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            {/* Notes */}
            {selectedLead.notes && selectedLead.notes.length > 0 && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-sm mb-2">Notes</h4>
                <div className="space-y-2">
                  {selectedLead.notes.map((note: any, i: number) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-sm">
                      {note.content}
                      <p className="text-xs text-gray-400 mt-1">
                        {note.createdBy?.firstName} {note.createdBy?.lastName} • {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activities */}
            {selectedLead.activities && selectedLead.activities.length > 0 && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-sm mb-2">Activity History</h4>
                <div className="space-y-2">
                  {selectedLead.activities.map((activity: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 text-sm py-1 border-b border-gray-50 dark:border-gray-800/50">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        activity.type === 'call' ? 'bg-green-100 text-green-700' :
                        activity.type === 'email' ? 'bg-blue-100 text-blue-700' :
                        activity.type === 'meeting' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {activity.type}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">{activity.description}</span>
                      <span className="text-xs text-gray-400 ml-auto">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
              <button
                onClick={() => {
                  setEditForm({
                    ...selectedLead,
                    notes: selectedLead.notes?.[0]?.content || '',
                  });
                  setShowDetailsModal(false);
                  setShowEditModal(true);
                }}
                className="btn-secondary text-sm flex-1"
              >
                <Edit size={16} className="inline mr-1" /> Edit
              </button>
              <button
                onClick={() => {
                  const newStatus = selectedLead.status === 'converted' ? 'new' : 'converted';
                  handleStatusChange(selectedLead._id, newStatus);
                  setShowDetailsModal(false);
                }}
                className={`btn-${selectedLead.status === 'converted' ? 'secondary' : 'primary'} text-sm flex-1`}
              >
                {selectedLead.status === 'converted' ? '↩️ Revert' : '✅ Mark Converted'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ============================================
          PASSWORD MODAL - Shows on conversion
          ============================================ */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => { 
          setShowPasswordModal(false); 
          setConvertedPassword(null);
          setConvertedLeadName(null);
        }}
        title="🎉 Student Account Created!"
        size="md"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              {convertedLeadName} has been converted!
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              A student account has been created. Share these credentials:
            </p>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Temporary Password</p>
            <div className="flex items-center justify-center gap-3">
              <p className="text-2xl font-bold text-primary-600 font-mono tracking-wider">
                {convertedPassword}
              </p>
              <button
                onClick={() => convertedPassword && copyToClipboard(convertedPassword)}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Copy password"
              >
                <Copy size={18} className="text-gray-500" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <span>📧 Password sent to student's email</span>
          </div>
          
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => {
                if (convertedPassword) {
                  copyToClipboard(convertedPassword);
                }
              }}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <Copy size={16} /> Copy Password
            </button>
            <button
              onClick={() => { 
                setShowPasswordModal(false); 
                setConvertedPassword(null);
                setConvertedLeadName(null);
              }}
              className="btn-secondary flex-1"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LeadPipeline;