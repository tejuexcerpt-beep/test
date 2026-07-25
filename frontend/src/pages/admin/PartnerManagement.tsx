// // import React, { useEffect, useState } from 'react';
// // import {
// //   Users,
// //   Search,
// //   Eye,
// //   Download,
// //   Mail,
// //   Phone,
// //   Calendar,
// //   CheckCircle,
// //   XCircle,
// //   Clock,
// //   TrendingUp,
// //   Award,
// //   DollarSign,
// //   BarChart3,
// //   ChevronDown,
// //   ChevronUp,
// //   UserPlus,
// //   Filter,
// //   Building2,
// //   Briefcase,
// //   Star,
// //   StarOff,
// //   Activity,
// //   UserCheck,
// //   UserX,
// //   Wallet,
// //   BookOpen,
// //   GraduationCap,
// //   Crown,
// //   Sparkles
// // } from 'lucide-react';
// // import toast from 'react-hot-toast';
// // import api from '../../api/axios';
// // import DataTable, { Column } from '../../components/common/DataTable';
// // import Badge from '../../components/common/Badge';
// // import StatCard from '../../components/common/StatCard';
// // import Modal from '../../components/common/Modal';
// // import Loader from '../../components/common/Loader';

// // interface Partner {
// //   _id: string;
// //   firstName: string;
// //   lastName: string;
// //   email: string;
// //   phone: string;
// //   status: string;
// //   role: string;
// //   createdAt: string;
// //   partnerDetails?: {
// //     companyName: string;
// //     companyWebsite: string;
// //     gstNumber: string;
// //     panNumber: string;
// //     commissionRate: number;
// //     kycVerified: boolean;
// //     status: 'pending' | 'approved' | 'rejected' | 'suspended';
// //   };
// //   plan?: {
// //     plan: string;
// //     maxCourses: number;
// //     price: number;
// //     status: string;
// //     isTrial: boolean;
// //     endDate: string;
// //   };
// //   stats?: {
// //     totalLeads: number;
// //     convertedLeads: number;
// //     totalAdmissions: number;
// //     totalCourses: number;
// //     publishedCourses: number;
// //     totalRevenue: number;
// //     certificatesIssued: number;
// //     conversionRate: number;
// //     activeStudents: number;
// //     completedStudents: number;
// //   };
// // }

// // interface PartnerStats {
// //   total: number;
// //   active: number;
// //   pending: number;
// //   approved: number;
// //   rejected: number;
// //   suspended: number;
// //   totalLeads: number;
// //   totalRevenue: number;
// //   totalCourses: number;
// // }

// // const PartnerManagement: React.FC = () => {
// //   const [partners, setPartners] = useState<Partner[]>([]);
// //   const [stats, setStats] = useState<PartnerStats | null>(null);
// //   const [loading, setLoading] = useState(true);
// //   const [page, setPage] = useState(1);
// //   const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
// //   const [search, setSearch] = useState('');
// //   const [statusFilter, setStatusFilter] = useState<string>('');
// //   const [kycFilter, setKycFilter] = useState<string>('');
// //   const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
// //   const [showDetailsModal, setShowDetailsModal] = useState(false);
// //   const [showKycModal, setShowKycModal] = useState(false);
// //   const [loadingDetails, setLoadingDetails] = useState(false);
// //   const [sortField, setSortField] = useState<string>('createdAt');
// //   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
// //   const [expandedFilters, setExpandedFilters] = useState(false);
// //   const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

// //   // Fetch partners
// //   const fetchPartners = async () => {
// //     setLoading(true);
// //     try {
// //       const params: any = {
// //         page,
// //         limit: 20,
// //         search,
// //         role: 'partner',
// //       };
// //       if (statusFilter) params.status = statusFilter;
// //       if (sortField) params.sort = `${sortOrder === 'desc' ? '-' : ''}${sortField}`;

// //       const res = await api.get('/users', { params });
      
// //       // Enrich partner data with stats
// //       const enrichedPartners = await Promise.all(
// //         res.data.data.map(async (partner: any) => {
// //           try {
// //             // Get partner stats
// //             const statsRes = await api.get(`/partner/admin-stats/${partner._id}`);
// //             return {
// //               ...partner,
// //               stats: statsRes.data.data,
// //             };
// //           } catch {
// //             return {
// //               ...partner,
// //               stats: {
// //                 totalLeads: 0,
// //                 convertedLeads: 0,
// //                 totalAdmissions: 0,
// //                 totalCourses: 0,
// //                 publishedCourses: 0,
// //                 totalRevenue: 0,
// //                 certificatesIssued: 0,
// //                 conversionRate: 0,
// //                 activeStudents: 0,
// //                 completedStudents: 0,
// //               },
// //             };
// //           }
// //         })
// //       );

// //       setPartners(enrichedPartners);
// //       setPagination(res.data.pagination);
// //     } catch (err: any) {
// //       toast.error(err.response?.data?.message || 'Failed to load partners');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Fetch stats
// //   const fetchStats = async () => {
// //     try {
// //       const res = await api.get('/partner/admin-stats');
// //       setStats(res.data.data);
// //     } catch (err) {
// //       console.error('Failed to load partner stats', err);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchPartners();
// //     fetchStats();
// //   }, [page, search, statusFilter, sortField, sortOrder]);

// //   // Update partner KYC status
// // const updateKYCStatus = async (partnerId: string, status: string) => {
// //   setUpdatingStatus(partnerId);
// //   try {
// //     // This should match the route in partner.js
// //     await api.patch(`/partner/admin-kyc/${partnerId}`, { 
// //       kycStatus: status,
// //       reason: status === 'rejected' ? 'KYC verification failed. Please upload valid documents.' : undefined
// //     });
// //     toast.success(`KYC status updated to ${status}`);
// //     fetchPartners();
// //     setShowKycModal(false);
// //   } catch (err: any) {
// //     toast.error(err.response?.data?.message || 'Failed to update KYC status');
// //   } finally {
// //     setUpdatingStatus(null);
// //   }
// // };

// //   // Update partner status
// //   const updatePartnerStatus = async (partnerId: string, status: string) => {
// //     setUpdatingStatus(partnerId);
// //     try {
// //       await api.put(`/users/${partnerId}`, { status });
// //       toast.success(`Partner status updated to ${status}`);
// //       fetchPartners();
// //     } catch (err: any) {
// //       toast.error(err.response?.data?.message || 'Failed to update status');
// //     } finally {
// //       setUpdatingStatus(null);
// //     }
// //   };

// //   // Export to CSV
// //   const exportToCSV = () => {
// //     const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'KYC', 'Plan', 'Courses', 'Leads', 'Revenue', 'Students', 'Joined Date'];
// //     const rows = partners.map(p => [
// //       `${p.firstName} ${p.lastName}`,
// //       p.email,
// //       p.phone || '—',
// //       p.partnerDetails?.companyName || '—',
// //       p.status,
// //       p.partnerDetails?.kycVerified ? 'Verified' : 'Pending',
// //       p.plan?.plan || 'Trial',
// //       p.stats?.totalCourses || 0,
// //       p.stats?.totalLeads || 0,
// //       p.stats?.totalRevenue ? `₹${p.stats.totalRevenue.toFixed(2)}` : '—',
// //       p.stats?.activeStudents || 0,
// //       new Date(p.createdAt).toLocaleDateString(),
// //     ]);

// //     const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
// //     const blob = new Blob([csv], { type: 'text/csv' });
// //     const url = URL.createObjectURL(blob);
// //     const a = document.createElement('a');
// //     a.href = url;
// //     a.download = `partners_${new Date().toISOString().split('T')[0]}.csv`;
// //     a.click();
// //     URL.revokeObjectURL(url);
// //     toast.success('Export started!');
// //   };

// //   // View partner details
// //   const viewPartnerDetails = async (partner: Partner) => {
// //     setSelectedPartner(partner);
// //     setShowDetailsModal(true);
// //   };

// //   const getStatusBadgeVariant = (status: string): any => {
// //     const map: Record<string, any> = {
// //       'active': 'success',
// //       'pending': 'warning',
// //       'approved': 'success',
// //       'rejected': 'danger',
// //       'suspended': 'danger',
// //       'inactive': 'default',
// //     };
// //     return map[status] || 'default';
// //   };

// //   const getKYCStatusBadge = (kycVerified: boolean): any => {
// //     return kycVerified ? 'success' : 'warning';
// //   };

// //   const getPlanBadge = (plan: string): any => {
// //     const map: Record<string, any> = {
// //       'trial': 'default',
// //       'prime': 'info',
// //       'upgrade': 'primary',
// //       'premium': 'success',
// //     };
// //     return map[plan] || 'default';
// //   };

// //   const columns: Column<Partner>[] = [
// //     {
// //       header: 'Partner',
// //       accessor: (row) => (
// //         <div className="flex items-center gap-3">
// //           <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
// //             {row.firstName?.[0]}{row.lastName?.[0]}
// //           </div>
// //           <div>
// //             <p className="font-medium text-sm">{row.firstName} {row.lastName}</p>
// //             <p className="text-xs text-gray-500">{row.email}</p>
// //           </div>
// //         </div>
// //       ),
// //     },
// //     {
// //       header: 'Company',
// //       accessor: (row) => (
// //         <div>
// //           <p className="text-sm font-medium">{row.partnerDetails?.companyName || '—'}</p>
// //           <p className="text-xs text-gray-500">{row.partnerDetails?.companyWebsite || '—'}</p>
// //         </div>
// //       ),
// //     },
// //     {
// //       header: 'Status',
// //       accessor: (row) => (
// //         <Badge variant={getStatusBadgeVariant(row.status)}>
// //           {row.status}
// //         </Badge>
// //       ),
// //     },
// //     {
// //       header: 'KYC',
// //       accessor: (row) => (
// //         <Badge variant={getKYCStatusBadge(row.partnerDetails?.kycVerified || false)}>
// //           {row.partnerDetails?.kycVerified ? '✅ Verified' : '⏳ Pending'}
// //         </Badge>
// //       ),
// //     },
// //     {
// //       header: 'Plan',
// //       accessor: (row) => (
// //         <div>
// //           <Badge variant={getPlanBadge(row.plan?.plan || 'trial')}>
// //             {row.plan?.plan || 'Trial'}
// //           </Badge>
// //           <p className="text-xs text-gray-500 mt-1">{row.plan?.maxCourses || 1} courses</p>
// //         </div>
// //       ),
// //     },
// //     {
// //       header: 'Leads',
// //       accessor: (row) => (
// //         <div className="text-center">
// //           <p className="font-semibold">{row.stats?.totalLeads || 0}</p>
// //           <p className="text-xs text-gray-500">{row.stats?.conversionRate || 0}% converted</p>
// //         </div>
// //       ),
// //     },
// //     {
// //       header: 'Revenue',
// //       accessor: (row) => (
// //         row.stats?.totalRevenue ? (
// //           <span className="font-semibold text-green-600">₹{row.stats.totalRevenue.toFixed(2)}</span>
// //         ) : (
// //           <span className="text-gray-400 text-xs">—</span>
// //         )
// //       ),
// //     },
// //     {
// //       header: 'Students',
// //       accessor: (row) => (
// //         <div className="text-center">
// //           <p className="font-semibold">{row.stats?.activeStudents || 0}</p>
// //           <p className="text-xs text-gray-500">{row.stats?.completedStudents || 0} completed</p>
// //         </div>
// //       ),
// //     },
// //     {
// //       header: 'Joined',
// //       accessor: (row) => new Date(row.createdAt).toLocaleDateString(),
// //     },
// //     {
// //       header: 'Actions',
// //       accessor: (row) => (
// //         <div className="flex items-center gap-1">
// //           <button
// //             onClick={() => viewPartnerDetails(row)}
// //             className="btn-secondary text-xs px-2 py-1.5 flex items-center gap-1"
// //           >
// //             <Eye size={14} /> View
// //           </button>
// //           <select
// //             value=""
// //             onChange={(e) => {
// //               if (e.target.value) {
// //                 updatePartnerStatus(row._id, e.target.value);
// //                 e.target.value = '';
// //               }
// //             }}
// //             className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
// //           >
// //             <option value="">Status</option>
// //             <option value="active">Active</option>
// //             <option value="inactive">Inactive</option>
// //             <option value="suspended">Suspended</option>
// //           </select>
// //         </div>
// //       ),
// //     },
// //   ];

// //   return (
// //     <div className="space-y-6">
// //       {/* Header */}
// //       <div className="flex items-center justify-between flex-wrap gap-3">
// //         <div>
// //           <h1 className="text-2xl font-bold flex items-center gap-2">
// //             <Building2 size={24} className="text-primary-600" />
// //             Partner Management
// //           </h1>
// //           <p className="text-gray-500 dark:text-gray-400 text-sm">
// //             Manage all partners, their plans, and performance
// //           </p>
// //         </div>
// //         <button onClick={exportToCSV} className="btn-secondary inline-flex items-center gap-2">
// //           <Download size={18} /> Export CSV
// //         </button>
// //       </div>

// //       {/* Stats Cards */}
// //       {stats && (
// //         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
// //           <StatCard label="Total Partners" value={stats.total} icon={Users} />
// //           <StatCard
// //             label="Active"
// //             value={stats.active}
// //             icon={CheckCircle}
// //             color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
// //           />
// //           <StatCard
// //             label="Pending KYC"
// //             value={stats.pending}
// //             icon={Clock}
// //             color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
// //           />
// //           <StatCard
// //             label="Total Leads"
// //             value={stats.totalLeads}
// //             icon={TrendingUp}
// //             color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
// //           />
// //           <StatCard
// //             label="Total Revenue"
// //             value={`₹${(stats.totalRevenue || 0).toLocaleString()}`}
// //             icon={DollarSign}
// //             color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
// //           />
// //           <StatCard
// //             label="Total Courses"
// //             value={stats.totalCourses || 0}
// //             icon={BookOpen}
// //             color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
// //           />
// //         </div>
// //       )}

// //       {/* Filters */}
// //       <div className="card p-4">
// //         <button
// //           onClick={() => setExpandedFilters(!expandedFilters)}
// //           className="flex items-center justify-between w-full text-left font-medium"
// //         >
// //           <span className="flex items-center gap-2">
// //             <Filter size={18} /> Filters & Search
// //           </span>
// //           {expandedFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
// //         </button>

// //         <div className={`mt-4 space-y-3 ${expandedFilters ? 'block' : 'hidden'}`}>
// //           <div className="flex flex-wrap gap-3">
// //             <div className="relative flex-1 min-w-[200px]">
// //               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
// //               <input
// //                 value={search}
// //                 onChange={(e) => setSearch(e.target.value)}
// //                 placeholder="Search by name, email, or company..."
// //                 className="input-field pl-9"
// //               />
// //             </div>
// //             <select
// //               value={statusFilter}
// //               onChange={(e) => setStatusFilter(e.target.value)}
// //               className="input-field w-auto min-w-[130px]"
// //             >
// //               <option value="">All Status</option>
// //               <option value="active">Active</option>
// //               <option value="inactive">Inactive</option>
// //               <option value="suspended">Suspended</option>
// //               <option value="pending">Pending</option>
// //             </select>
// //             <select
// //               value={kycFilter}
// //               onChange={(e) => setKycFilter(e.target.value)}
// //               className="input-field w-auto min-w-[130px]"
// //             >
// //               <option value="">All KYC</option>
// //               <option value="verified">Verified</option>
// //               <option value="pending">Pending</option>
// //               <option value="rejected">Rejected</option>
// //             </select>
// //           </div>

// //           <div className="flex items-center gap-4 text-sm text-gray-500">
// //             <span>Sort by:</span>
// //             <select
// //               value={sortField}
// //               onChange={(e) => setSortField(e.target.value)}
// //               className="bg-transparent border-none text-sm focus:ring-0"
// //             >
// //               <option value="createdAt">Joined Date</option>
// //               <option value="firstName">Name</option>
// //               <option value="stats.totalLeads">Leads</option>
// //               <option value="stats.totalRevenue">Revenue</option>
// //             </select>
// //             <button
// //               onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
// //               className="text-primary-600"
// //             >
// //               {sortOrder === 'desc' ? '↓ Descending' : '↑ Ascending'}
// //             </button>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Partners Table */}
// //       <DataTable
// //         columns={columns}
// //         data={partners}
// //         loading={loading}
// //         pagination={pagination}
// //         onPageChange={setPage}
// //         emptyMessage="No partners found. Try adjusting your filters."
// //       />

// //       {/* Partner Details Modal */}
// //       <Modal
// //         isOpen={showDetailsModal}
// //         onClose={() => {
// //           setShowDetailsModal(false);
// //           setSelectedPartner(null);
// //         }}
// //         title={`Partner Details: ${selectedPartner?.firstName} ${selectedPartner?.lastName}`}
// //         size="lg"
// //       >
// //         {selectedPartner && (
// //           <div className="space-y-4">
// //             {/* Basic Info */}
// //             <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
// //               <div>
// //                 <p className="text-xs text-gray-500">Name</p>
// //                 <p className="font-semibold">{selectedPartner.firstName} {selectedPartner.lastName}</p>
// //               </div>
// //               <div>
// //                 <p className="text-xs text-gray-500">Email</p>
// //                 <p className="font-medium">{selectedPartner.email}</p>
// //               </div>
// //               <div>
// //                 <p className="text-xs text-gray-500">Phone</p>
// //                 <p className="font-medium">{selectedPartner.phone || '—'}</p>
// //               </div>
// //               <div>
// //                 <p className="text-xs text-gray-500">Status</p>
// //                 <Badge variant={getStatusBadgeVariant(selectedPartner.status)}>
// //                   {selectedPartner.status}
// //                 </Badge>
// //               </div>
// //               <div>
// //                 <p className="text-xs text-gray-500">Plan</p>
// //                 <Badge variant={getPlanBadge(selectedPartner.plan?.plan || 'trial')}>
// //                   {selectedPartner.plan?.plan || 'Trial'}
// //                 </Badge>
// //               </div>
// //               <div>
// //                 <p className="text-xs text-gray-500">Joined</p>
// //                 <p className="font-medium">{new Date(selectedPartner.createdAt).toLocaleDateString()}</p>
// //               </div>
// //             </div>

// //             {/* Company Details */}
// //             {selectedPartner.partnerDetails && (
// //               <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
// //                 <h4 className="font-semibold text-sm mb-2">Company Details</h4>
// //                 <div className="grid grid-cols-2 gap-3 text-sm">
// //                   <div>
// //                     <span className="text-gray-500">Company:</span>
// //                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyName || '—'}</span>
// //                   </div>
// //                   <div>
// //                     <span className="text-gray-500">Website:</span>
// //                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyWebsite || '—'}</span>
// //                   </div>
// //                   <div>
// //                     <span className="text-gray-500">GST:</span>
// //                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.gstNumber || '—'}</span>
// //                   </div>
// //                   <div>
// //                     <span className="text-gray-500">PAN:</span>
// //                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.panNumber || '—'}</span>
// //                   </div>
// //                   <div>
// //                     <span className="text-gray-500">Commission:</span>
// //                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.commissionRate || 20}%</span>
// //                   </div>
// //                   <div>
// //                     <span className="text-gray-500">KYC:</span>
// //                     <Badge variant={getKYCStatusBadge(selectedPartner.partnerDetails.kycVerified || false)}>
// //                       {selectedPartner.partnerDetails.kycVerified ? 'Verified' : 'Pending'}
// //                     </Badge>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}

// //             {/* Stats */}
// //             {selectedPartner.stats && (
// //               <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
// //                 <h4 className="font-semibold text-sm mb-2">Performance Stats</h4>
// //                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
// //                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
// //                     <p className="text-xs text-gray-500">Courses</p>
// //                     <p className="text-lg font-bold text-primary-600">{selectedPartner.stats.totalCourses || 0}</p>
// //                     <p className="text-xs text-gray-400">{selectedPartner.stats.publishedCourses || 0} published</p>
// //                   </div>
// //                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
// //                     <p className="text-xs text-gray-500">Leads</p>
// //                     <p className="text-lg font-bold text-blue-600">{selectedPartner.stats.totalLeads || 0}</p>
// //                     <p className="text-xs text-gray-400">{selectedPartner.stats.conversionRate || 0}% converted</p>
// //                   </div>
// //                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
// //                     <p className="text-xs text-gray-500">Students</p>
// //                     <p className="text-lg font-bold text-green-600">{selectedPartner.stats.activeStudents || 0}</p>
// //                     <p className="text-xs text-gray-400">{selectedPartner.stats.completedStudents || 0} completed</p>
// //                   </div>
// //                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
// //                     <p className="text-xs text-gray-500">Revenue</p>
// //                     <p className="text-lg font-bold text-green-600">₹{(selectedPartner.stats.totalRevenue || 0).toFixed(2)}</p>
// //                     <p className="text-xs text-gray-400">{selectedPartner.stats.certificatesIssued || 0} certificates</p>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}

// //             {/* Actions */}
// //             <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-2">
// //               <button
// //                 onClick={() => {
// //                   setShowDetailsModal(false);
// //                   setShowKycModal(true);
// //                 }}
// //                 className="btn-primary text-sm flex-1"
// //               >
// //                 <Shield size={16} className="inline mr-1" /> Manage KYC
// //               </button>
// //               <button
// //                 onClick={() => {
// //                   // Navigate to partner's courses
// //                   window.location.href = `/admin/courses?partner=${selectedPartner._id}`;
// //                 }}
// //                 className="btn-secondary text-sm flex-1"
// //               >
// //                 <BookOpen size={16} className="inline mr-1" /> View Courses
// //               </button>
// //               <button
// //                 onClick={() => {
// //                   // Navigate to partner's leads
// //                   window.location.href = `/admin/leads?partner=${selectedPartner._id}`;
// //                 }}
// //                 className="btn-secondary text-sm flex-1"
// //               >
// //                 <Users size={16} className="inline mr-1" /> View Leads
// //               </button>
// //             </div>
// //           </div>
// //         )}
// //       </Modal>

// //       {/* KYC Update Modal */}
// //       <Modal
// //         isOpen={showKycModal}
// //         onClose={() => setShowKycModal(false)}
// //         title="Update KYC Status"
// //         size="md"
// //       >
// //         {selectedPartner && (
// //           <div className="space-y-4">
// //             <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
// //               <p className="font-medium">{selectedPartner.firstName} {selectedPartner.lastName}</p>
// //               <p className="text-sm text-gray-500">{selectedPartner.email}</p>
// //               <p className="text-sm text-gray-500">{selectedPartner.partnerDetails?.companyName || '—'}</p>
// //               <div className="mt-2">
// //                 <Badge variant={getKYCStatusBadge(selectedPartner.partnerDetails?.kycVerified || false)}>
// //                   Current: {selectedPartner.partnerDetails?.kycVerified ? 'Verified' : 'Pending'}
// //                 </Badge>
// //               </div>
// //             </div>

// //             <div className="flex gap-2">
// //               <button
// //                 onClick={() => updateKYCStatus(selectedPartner._id, 'verified')}
// //                 disabled={updatingStatus === selectedPartner._id}
// //                 className="flex-1 btn-success text-sm flex items-center justify-center gap-2"
// //               >
// //                 <CheckCircle size={16} /> Approve
// //               </button>
// //               <button
// //                 onClick={() => updateKYCStatus(selectedPartner._id, 'rejected')}
// //                 disabled={updatingStatus === selectedPartner._id}
// //                 className="flex-1 btn-danger text-sm flex items-center justify-center gap-2"
// //               >
// //                 <XCircle size={16} /> Reject
// //               </button>
// //             </div>
// //             <button
// //               onClick={() => setShowKycModal(false)}
// //               className="btn-secondary w-full text-sm"
// //             >
// //               Cancel
// //             </button>
// //           </div>
// //         )}
// //       </Modal>
// //     </div>
// //   );
// // };

// // // Shield icon for KYC
// // const Shield: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
// //   <svg
// //     xmlns="http://www.w3.org/2000/svg"
// //     width={size}
// //     height={size}
// //     viewBox="0 0 24 24"
// //     fill="none"
// //     stroke="currentColor"
// //     strokeWidth="2"
// //     strokeLinecap="round"
// //     strokeLinejoin="round"
// //     className={className}
// //   >
// //     <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
// //     <polyline points="9 12 11 14 15 10" />
// //   </svg>
// // );

// // export default PartnerManagement;










// import React, { useEffect, useState } from 'react';
// import {
//   Users,
//   Search,
//   Eye,
//   Download,
//   Mail,
//   Phone,
//   Calendar,
//   CheckCircle,
//   XCircle,
//   Clock,
//   TrendingUp,
//   Award,
//   DollarSign,
//   BarChart3,
//   ChevronDown,
//   ChevronUp,
//   UserPlus,
//   Filter,
//   Building2,
//   Briefcase,
//   Star,
//   StarOff,
//   Activity,
//   UserCheck,
//   UserX,
//   Wallet,
//   BookOpen,
//   GraduationCap,
//   Crown,
//   Sparkles,
//   FileText,
//   Image as ImageIcon,
//   ExternalLink,
//   Shield
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import DataTable, { Column } from '../../components/common/DataTable';
// import Badge from '../../components/common/Badge';
// import StatCard from '../../components/common/StatCard';
// import Modal from '../../components/common/Modal';
// import Loader from '../../components/common/Loader';

// interface KYCImage {
//   url: string;
//   alt: string;
// }

// interface Partner {
//   _id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phone: string;
//   status: string;
//   role: string;
//   createdAt: string;
//   kycStatus: string;
//   kycDocuments?: {
//     type: string;
//     url: string;
//     uploadedAt: string;
//   }[];
//   partnerDetails?: {
//     companyName: string;
//     companyWebsite: string;
//     gstNumber: string;
//     panNumber: string;
//     commissionRate: number;
//     kycVerified: boolean;
//     status: 'pending' | 'approved' | 'rejected' | 'suspended';
//     bankDetails?: {
//       accountName: string;
//       accountNumber: string;
//       ifscCode: string;
//       bankName: string;
//       branchName: string;
//     };
//   };
//   plan?: {
//     plan: string;
//     maxCourses: number;
//     price: number;
//     status: string;
//     isTrial: boolean;
//     endDate: string;
//   };
//   stats?: {
//     totalLeads: number;
//     convertedLeads: number;
//     totalAdmissions: number;
//     totalCourses: number;
//     publishedCourses: number;
//     totalRevenue: number;
//     certificatesIssued: number;
//     conversionRate: number;
//     activeStudents: number;
//     completedStudents: number;
//   };
// }

// interface PartnerStats {
//   total: number;
//   active: number;
//   pending: number;
//   approved: number;
//   rejected: number;
//   suspended: number;
//   totalLeads: number;
//   totalRevenue: number;
//   totalCourses: number;
// }

// const PartnerManagement: React.FC = () => {
//   const [partners, setPartners] = useState<Partner[]>([]);
//   const [stats, setStats] = useState<PartnerStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [page, setPage] = useState(1);
//   const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
//   const [search, setSearch] = useState('');
//   const [statusFilter, setStatusFilter] = useState<string>('');
//   const [kycFilter, setKycFilter] = useState<string>('');
//   const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
//   const [showDetailsModal, setShowDetailsModal] = useState(false);
//   const [showKycModal, setShowKycModal] = useState(false);
//   const [showKycDocsModal, setShowKycDocsModal] = useState(false);
//   const [loadingDetails, setLoadingDetails] = useState(false);
//   const [sortField, setSortField] = useState<string>('createdAt');
//   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
//   const [expandedFilters, setExpandedFilters] = useState(false);
//   const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
//   const [selectedDocView, setSelectedDocView] = useState<{ url: string; type: string } | null>(null);

//   // Fetch partners
//   const fetchPartners = async () => {
//     setLoading(true);
//     try {
//       const params: any = {
//         page,
//         limit: 20,
//         search,
//         role: 'partner',
//       };
//       if (statusFilter) params.status = statusFilter;
//       if (sortField) params.sort = `${sortOrder === 'desc' ? '-' : ''}${sortField}`;

//       const res = await api.get('/users', { params });
      
//       const enrichedPartners = await Promise.all(
//         res.data.data.map(async (partner: any) => {
//           try {
//             const statsRes = await api.get(`/partner/admin-stats/${partner._id}`);
//             return {
//               ...partner,
//               stats: statsRes.data.data,
//             };
//           } catch {
//             return {
//               ...partner,
//               stats: {
//                 totalLeads: 0,
//                 convertedLeads: 0,
//                 totalAdmissions: 0,
//                 totalCourses: 0,
//                 publishedCourses: 0,
//                 totalRevenue: 0,
//                 certificatesIssued: 0,
//                 conversionRate: 0,
//                 activeStudents: 0,
//                 completedStudents: 0,
//               },
//             };
//           }
//         })
//       );

//       setPartners(enrichedPartners);
//       setPagination(res.data.pagination);
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to load partners');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Fetch stats
//   const fetchStats = async () => {
//     try {
//       const res = await api.get('/partner/admin-stats');
//       setStats(res.data.data);
//     } catch (err) {
//       console.error('Failed to load partner stats', err);
//     }
//   };

//   useEffect(() => {
//     fetchPartners();
//     fetchStats();
//   }, [page, search, statusFilter, sortField, sortOrder]);

//   // Update partner KYC status
//   const updateKYCStatus = async (partnerId: string, status: string) => {
//     setUpdatingStatus(partnerId);
//     try {
//       await api.patch(`/partner/admin-kyc/${partnerId}`, { kycStatus: status });
//       toast.success(`KYC status updated to ${status}`);
//       fetchPartners();
//       setShowKycModal(false);
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update KYC status');
//     } finally {
//       setUpdatingStatus(null);
//     }
//   };

//   // Update partner status
//   const updatePartnerStatus = async (partnerId: string, status: string) => {
//     setUpdatingStatus(partnerId);
//     try {
//       await api.put(`/users/${partnerId}`, { status });
//       toast.success(`Partner status updated to ${status}`);
//       fetchPartners();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update status');
//     } finally {
//       setUpdatingStatus(null);
//     }
//   };

//   // Export to CSV
//   const exportToCSV = () => {
//     const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'KYC', 'Plan', 'Courses', 'Leads', 'Revenue', 'Students', 'Joined Date'];
//     const rows = partners.map(p => [
//       `${p.firstName} ${p.lastName}`,
//       p.email,
//       p.phone || '—',
//       p.partnerDetails?.companyName || '—',
//       p.status,
//       p.kycStatus || 'pending',
//       p.plan?.plan || 'Trial',
//       p.stats?.totalCourses || 0,
//       p.stats?.totalLeads || 0,
//       p.stats?.totalRevenue ? `₹${p.stats.totalRevenue.toFixed(2)}` : '—',
//       p.stats?.activeStudents || 0,
//       new Date(p.createdAt).toLocaleDateString(),
//     ]);

//     const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
//     const blob = new Blob([csv], { type: 'text/csv' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `partners_${new Date().toISOString().split('T')[0]}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('Export started!');
//   };

//   // View partner details
//   const viewPartnerDetails = async (partner: Partner) => {
//     // Fetch full partner details with KYC documents
//     try {
//       const res = await api.get(`/users/${partner._id}`);
//       setSelectedPartner({
//         ...partner,
//         ...res.data.data,
//       });
//     } catch (err) {
//       setSelectedPartner(partner);
//     }
//     setShowDetailsModal(true);
//   };

//   const getStatusBadgeVariant = (status: string): any => {
//     const map: Record<string, any> = {
//       'active': 'success',
//       'pending': 'warning',
//       'approved': 'success',
//       'rejected': 'danger',
//       'suspended': 'danger',
//       'inactive': 'default',
//     };
//     return map[status] || 'default';
//   };

//   const getKYCStatusBadge = (status: string): any => {
//     const map: Record<string, any> = {
//       'pending': 'default',
//       'submitted': 'warning',
//       'verified': 'success',
//       'rejected': 'danger',
//     };
//     return map[status] || 'default';
//   };

//   const getKYCStatusLabel = (status: string): string => {
//     const map: Record<string, string> = {
//       'pending': '⏳ Pending',
//       'submitted': '📤 Submitted',
//       'verified': '✅ Verified',
//       'rejected': '❌ Rejected',
//     };
//     return map[status] || status;
//   };

//   const getPlanBadge = (plan: string): any => {
//     const map: Record<string, any> = {
//       'trial': 'default',
//       'prime': 'info',
//       'upgrade': 'primary',
//       'premium': 'success',
//     };
//     return map[plan] || 'default';
//   };

//   const getDocumentTypeLabel = (type: string): string => {
//     const map: Record<string, string> = {
//       'pan_card': 'PAN Card',
//       'gst_certificate': 'GST Certificate',
//       'bank_statement': 'Bank Statement',
//       'business_registration': 'Business Registration',
//       'address_proof': 'Address Proof',
//       'id_proof': 'ID Proof',
//       'company_letterhead': 'Company Letterhead',
//       'other': 'Other Document',
//     };
//     return map[type] || type;
//   };

//   const columns: Column<Partner>[] = [
//     {
//       header: 'Partner',
//       accessor: (row) => (
//         <div className="flex items-center gap-3">
//           <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
//             {row.firstName?.[0]}{row.lastName?.[0]}
//           </div>
//           <div>
//             <p className="font-medium text-sm">{row.firstName} {row.lastName}</p>
//             <p className="text-xs text-gray-500">{row.email}</p>
//           </div>
//         </div>
//       ),
//     },
//     {
//       header: 'Company',
//       accessor: (row) => (
//         <div>
//           <p className="text-sm font-medium">{row.partnerDetails?.companyName || '—'}</p>
//           <p className="text-xs text-gray-500">{row.partnerDetails?.companyWebsite || '—'}</p>
//         </div>
//       ),
//     },
//     {
//       header: 'Status',
//       accessor: (row) => (
//         <Badge variant={getStatusBadgeVariant(row.status)}>
//           {row.status}
//         </Badge>
//       ),
//     },
//     {
//       header: 'KYC',
//       accessor: (row) => (
//         <Badge variant={getKYCStatusBadge(row.kycStatus || 'pending')}>
//           {getKYCStatusLabel(row.kycStatus || 'pending')}
//         </Badge>
//       ),
//     },
//     {
//       header: 'Plan',
//       accessor: (row) => (
//         <div>
//           <Badge variant={getPlanBadge(row.plan?.plan || 'trial')}>
//             {row.plan?.plan || 'Trial'}
//           </Badge>
//           <p className="text-xs text-gray-500 mt-1">{row.plan?.maxCourses || 1} courses</p>
//         </div>
//       ),
//     },
//     {
//       header: 'Leads',
//       accessor: (row) => (
//         <div className="text-center">
//           <p className="font-semibold">{row.stats?.totalLeads || 0}</p>
//           <p className="text-xs text-gray-500">{row.stats?.conversionRate || 0}% converted</p>
//         </div>
//       ),
//     },
//     {
//       header: 'Revenue',
//       accessor: (row) => (
//         row.stats?.totalRevenue ? (
//           <span className="font-semibold text-green-600">₹{row.stats.totalRevenue.toFixed(2)}</span>
//         ) : (
//           <span className="text-gray-400 text-xs">—</span>
//         )
//       ),
//     },
//     {
//       header: 'Students',
//       accessor: (row) => (
//         <div className="text-center">
//           <p className="font-semibold">{row.stats?.activeStudents || 0}</p>
//           <p className="text-xs text-gray-500">{row.stats?.completedStudents || 0} completed</p>
//         </div>
//       ),
//     },
//     {
//       header: 'Joined',
//       accessor: (row) => new Date(row.createdAt).toLocaleDateString(),
//     },
//     {
//       header: 'Actions',
//       accessor: (row) => (
//         <div className="flex items-center gap-1">
//           <button
//             onClick={() => viewPartnerDetails(row)}
//             className="btn-secondary text-xs px-2 py-1.5 flex items-center gap-1"
//           >
//             <Eye size={14} /> View
//           </button>
//           <select
//             value=""
//             onChange={(e) => {
//               if (e.target.value) {
//                 updatePartnerStatus(row._id, e.target.value);
//                 e.target.value = '';
//               }
//             }}
//             className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
//           >
//             <option value="">Status</option>
//             <option value="active">Active</option>
//             <option value="inactive">Inactive</option>
//             <option value="suspended">Suspended</option>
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
//           <h1 className="text-2xl font-bold flex items-center gap-2">
//             <Building2 size={24} className="text-primary-600" />
//             Partner Management
//           </h1>
//           <p className="text-gray-500 dark:text-gray-400 text-sm">
//             Manage all partners, their plans, and performance
//           </p>
//         </div>
//         <button onClick={exportToCSV} className="btn-secondary inline-flex items-center gap-2">
//           <Download size={18} /> Export CSV
//         </button>
//       </div>

//       {/* Stats Cards */}
//       {stats && (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
//           <StatCard label="Total Partners" value={stats.total} icon={Users} />
//           <StatCard
//             label="Active"
//             value={stats.active}
//             icon={CheckCircle}
//             color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
//           />
//           <StatCard
//             label="Pending KYC"
//             value={stats.pending}
//             icon={Clock}
//             color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
//           />
//           <StatCard
//             label="Total Leads"
//             value={stats.totalLeads}
//             icon={TrendingUp}
//             color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
//           />
//           <StatCard
//             label="Total Revenue"
//             value={`₹${(stats.totalRevenue || 0).toLocaleString()}`}
//             icon={DollarSign}
//             color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
//           />
//           <StatCard
//             label="Total Courses"
//             value={stats.totalCourses || 0}
//             icon={BookOpen}
//             color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
//           />
//         </div>
//       )}

//       {/* Filters */}
//       <div className="card p-4">
//         <button
//           onClick={() => setExpandedFilters(!expandedFilters)}
//           className="flex items-center justify-between w-full text-left font-medium"
//         >
//           <span className="flex items-center gap-2">
//             <Filter size={18} /> Filters & Search
//           </span>
//           {expandedFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         <div className={`mt-4 space-y-3 ${expandedFilters ? 'block' : 'hidden'}`}>
//           <div className="flex flex-wrap gap-3">
//             <div className="relative flex-1 min-w-[200px]">
//               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//               <input
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search by name, email, or company..."
//                 className="input-field pl-9"
//               />
//             </div>
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="input-field w-auto min-w-[130px]"
//             >
//               <option value="">All Status</option>
//               <option value="active">Active</option>
//               <option value="inactive">Inactive</option>
//               <option value="suspended">Suspended</option>
//               <option value="pending">Pending</option>
//             </select>
//             <select
//               value={kycFilter}
//               onChange={(e) => setKycFilter(e.target.value)}
//               className="input-field w-auto min-w-[130px]"
//             >
//               <option value="">All KYC</option>
//               <option value="verified">Verified</option>
//               <option value="pending">Pending</option>
//               <option value="submitted">Submitted</option>
//               <option value="rejected">Rejected</option>
//             </select>
//           </div>

//           <div className="flex items-center gap-4 text-sm text-gray-500">
//             <span>Sort by:</span>
//             <select
//               value={sortField}
//               onChange={(e) => setSortField(e.target.value)}
//               className="bg-transparent border-none text-sm focus:ring-0"
//             >
//               <option value="createdAt">Joined Date</option>
//               <option value="firstName">Name</option>
//               <option value="stats.totalLeads">Leads</option>
//               <option value="stats.totalRevenue">Revenue</option>
//             </select>
//             <button
//               onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
//               className="text-primary-600"
//             >
//               {sortOrder === 'desc' ? '↓ Descending' : '↑ Ascending'}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Partners Table */}
//       <DataTable
//         columns={columns}
//         data={partners}
//         loading={loading}
//         pagination={pagination}
//         onPageChange={setPage}
//         emptyMessage="No partners found. Try adjusting your filters."
//       />

//       {/* Partner Details Modal */}
//       <Modal
//         isOpen={showDetailsModal}
//         onClose={() => {
//           setShowDetailsModal(false);
//           setSelectedPartner(null);
//         }}
//         title={`Partner Details: ${selectedPartner?.firstName} ${selectedPartner?.lastName}`}
//         size="lg"
//       >
//         {selectedPartner && (
//           <div className="space-y-4 max-h-[80vh] overflow-y-auto">
//             {/* Basic Info */}
//             <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//               <div>
//                 <p className="text-xs text-gray-500">Name</p>
//                 <p className="font-semibold">{selectedPartner.firstName} {selectedPartner.lastName}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Email</p>
//                 <p className="font-medium">{selectedPartner.email}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Phone</p>
//                 <p className="font-medium">{selectedPartner.phone || '—'}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Status</p>
//                 <Badge variant={getStatusBadgeVariant(selectedPartner.status)}>
//                   {selectedPartner.status}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">KYC Status</p>
//                 <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
//                   {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Plan</p>
//                 <Badge variant={getPlanBadge(selectedPartner.plan?.plan || 'trial')}>
//                   {selectedPartner.plan?.plan || 'Trial'}
//                 </Badge>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Joined</p>
//                 <p className="font-medium">{new Date(selectedPartner.createdAt).toLocaleDateString()}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Courses Used</p>
//                 <p className="font-medium">{selectedPartner.stats?.totalCourses || 0} / {selectedPartner.plan?.maxCourses || 1}</p>
//               </div>
//             </div>

//             {/* Company Details */}
//             {selectedPartner.partnerDetails && (
//               <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//                 <h4 className="font-semibold text-sm mb-2">Company Details</h4>
//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div>
//                     <span className="text-gray-500">Company:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyName || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">Website:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyWebsite || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">GST:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.gstNumber || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">PAN:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.panNumber || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">Commission:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.commissionRate || 20}%</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">KYC:</span>
//                     <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
//                       {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
//                     </Badge>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Bank Details */}
//             {selectedPartner.partnerDetails?.bankDetails && (
//               <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//                 <h4 className="font-semibold text-sm mb-2">Bank Details</h4>
//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div>
//                     <span className="text-gray-500">Account Name:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.accountName || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">Account Number:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.accountNumber || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">IFSC:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.ifscCode || '—'}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500">Bank Name:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.bankName || '—'}</span>
//                   </div>
//                   <div className="col-span-2">
//                     <span className="text-gray-500">Branch:</span>
//                     <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.branchName || '—'}</span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ============================================
//                 KYC DOCUMENTS - NEW SECTION
//                 ============================================ */}
//             <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//               <div className="flex items-center justify-between mb-2">
//                 <h4 className="font-semibold text-sm flex items-center gap-2">
//                   <FileText size={16} className="text-primary-600" />
//                   KYC Documents
//                   <Badge variant="default" className="text-xs">
//                     {selectedPartner.kycDocuments?.length || 0}
//                   </Badge>
//                 </h4>
//                 {(selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0) && (
//                   <button
//                     onClick={() => setShowKycDocsModal(true)}
//                     className="text-primary-600 text-xs hover:underline flex items-center gap-1"
//                   >
//                     <Eye size={14} /> View All
//                   </button>
//                 )}
//               </div>

//               {selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0 ? (
//                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
//                   {selectedPartner.kycDocuments.slice(0, 6).map((doc, index) => (
//                     <div
//                       key={index}
//                       className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 hover:border-primary-200 transition-colors cursor-pointer"
//                       onClick={() => {
//                         setSelectedDocView({ url: doc.url, type: doc.type });
//                       }}
//                     >
//                       <div className="flex items-center gap-2">
//                         <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
//                           {doc.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
//                             <ImageIcon size={14} />
//                           ) : (
//                             <FileText size={14} />
//                           )}
//                         </div>
//                         <div className="flex-1 min-w-0">
//                           <p className="text-xs font-medium truncate capitalize">
//                             {getDocumentTypeLabel(doc.type)}
//                           </p>
//                           <p className="text-[10px] text-gray-400">
//                             {new Date(doc.uploadedAt).toLocaleDateString()}
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                   {selectedPartner.kycDocuments.length > 6 && (
//                     <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 flex items-center justify-center text-xs text-gray-500">
//                       +{selectedPartner.kycDocuments.length - 6} more
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <p className="text-sm text-gray-400 text-center py-4">
//                   No KYC documents uploaded yet
//                 </p>
//               )}
//             </div>

//             {/* Stats */}
//             {selectedPartner.stats && (
//               <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//                 <h4 className="font-semibold text-sm mb-2">Performance Stats</h4>
//                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
//                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
//                     <p className="text-xs text-gray-500">Courses</p>
//                     <p className="text-lg font-bold text-primary-600">{selectedPartner.stats.totalCourses || 0}</p>
//                     <p className="text-xs text-gray-400">{selectedPartner.stats.publishedCourses || 0} published</p>
//                   </div>
//                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
//                     <p className="text-xs text-gray-500">Leads</p>
//                     <p className="text-lg font-bold text-blue-600">{selectedPartner.stats.totalLeads || 0}</p>
//                     <p className="text-xs text-gray-400">{selectedPartner.stats.conversionRate || 0}% converted</p>
//                   </div>
//                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
//                     <p className="text-xs text-gray-500">Students</p>
//                     <p className="text-lg font-bold text-green-600">{selectedPartner.stats.activeStudents || 0}</p>
//                     <p className="text-xs text-gray-400">{selectedPartner.stats.completedStudents || 0} completed</p>
//                   </div>
//                   <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
//                     <p className="text-xs text-gray-500">Revenue</p>
//                     <p className="text-lg font-bold text-green-600">₹{(selectedPartner.stats.totalRevenue || 0).toFixed(2)}</p>
//                     <p className="text-xs text-gray-400">{selectedPartner.stats.certificatesIssued || 0} certificates</p>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Actions */}
//             <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-2">
//               <button
//                 onClick={() => {
//                   setShowDetailsModal(false);
//                   setShowKycModal(true);
//                 }}
//                 className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
//               >
//                 <Shield size={16} /> Manage KYC
//               </button>
//               <button
//                 onClick={() => {
//                   window.open(`/admin/courses?partner=${selectedPartner._id}`, '_blank');
//                 }}
//                 className="btn-secondary text-sm flex-1 flex items-center justify-center gap-2"
//               >
//                 <BookOpen size={16} /> View Courses
//               </button>
//               <button
//                 onClick={() => {
//                   window.open(`/admin/leads?partner=${selectedPartner._id}`, '_blank');
//                 }}
//                 className="btn-secondary text-sm flex-1 flex items-center justify-center gap-2"
//               >
//                 <Users size={16} /> View Leads
//               </button>
//             </div>
//           </div>
//         )}
//       </Modal>

//       {/* KYC Documents Modal */}
//       <Modal
//         isOpen={showKycDocsModal}
//         onClose={() => setShowKycDocsModal(false)}
//         title={`KYC Documents: ${selectedPartner?.firstName} ${selectedPartner?.lastName}`}
//         size="lg"
//       >
//         {selectedPartner && selectedPartner.kycDocuments && (
//           <div className="space-y-4 max-h-[70vh] overflow-y-auto">
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               {selectedPartner.kycDocuments.map((doc, index) => (
//                 <div
//                   key={index}
//                   className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
//                 >
//                   <div className="flex items-start justify-between">
//                     <div>
//                       <p className="font-medium capitalize">{getDocumentTypeLabel(doc.type)}</p>
//                       <p className="text-xs text-gray-500">
//                         Uploaded: {new Date(doc.uploadedAt).toLocaleString()}
//                       </p>
//                     </div>
//                     <a
//                       href={doc.url}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="text-primary-600 hover:text-primary-800 p-1 rounded hover:bg-primary-50 transition-colors"
//                     >
//                       <ExternalLink size={18} />
//                     </a>
//                   </div>
//                   <div className="mt-2">
//                     {doc.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
//                       <img
//                         src={doc.url}
//                         alt={doc.type}
//                         className="w-full h-32 object-cover rounded-lg border border-gray-100 dark:border-gray-800 cursor-pointer"
//                         onClick={() => window.open(doc.url, '_blank')}
//                       />
//                     ) : (
//                       <div
//                         className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center cursor-pointer border border-gray-200 dark:border-gray-700"
//                         onClick={() => window.open(doc.url, '_blank')}
//                       >
//                         <FileText size={32} className="text-gray-400" />
//                         <span className="ml-2 text-sm text-gray-500">Click to view</span>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </Modal>

//       {/* KYC Update Modal */}
//       <Modal
//         isOpen={showKycModal}
//         onClose={() => setShowKycModal(false)}
//         title="Update KYC Status"
//         size="md"
//       >
//         {selectedPartner && (
//           <div className="space-y-4">
//             <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//               <p className="font-medium">{selectedPartner.firstName} {selectedPartner.lastName}</p>
//               <p className="text-sm text-gray-500">{selectedPartner.email}</p>
//               <p className="text-sm text-gray-500">{selectedPartner.partnerDetails?.companyName || '—'}</p>
//               <div className="mt-2 flex items-center gap-2">
//                 <span className="text-sm text-gray-500">Current KYC:</span>
//                 <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
//                   {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
//                 </Badge>
//               </div>
//               {selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0 && (
//                 <div className="mt-2">
//                   <p className="text-xs text-gray-500">Documents: {selectedPartner.kycDocuments.length} uploaded</p>
//                 </div>
//               )}
//             </div>

//             <div className="flex gap-2">
//               <button
//                 onClick={() => updateKYCStatus(selectedPartner._id, 'verified')}
//                 disabled={updatingStatus === selectedPartner._id}
//                 className="flex-1 btn-success text-sm flex items-center justify-center gap-2"
//               >
//                 {updatingStatus === selectedPartner._id ? (
//                   <Loader size={16} className="animate-spin" />
//                 ) : (
//                   <CheckCircle size={16} />
//                 )}
//                 Approve
//               </button>
//               <button
//                 onClick={() => updateKYCStatus(selectedPartner._id, 'rejected')}
//                 disabled={updatingStatus === selectedPartner._id}
//                 className="flex-1 btn-danger text-sm flex items-center justify-center gap-2"
//               >
//                 {updatingStatus === selectedPartner._id ? (
//                   <Loader size={16} className="animate-spin" />
//                 ) : (
//                   <XCircle size={16} />
//                 )}
//                 Reject
//               </button>
//             </div>
//             <button
//               onClick={() => setShowKycModal(false)}
//               className="btn-secondary w-full text-sm"
//             >
//               Cancel
//             </button>
//           </div>
//         )}
//       </Modal>

//       {/* Document Preview Modal */}
//       <Modal
//         isOpen={!!selectedDocView}
//         onClose={() => setSelectedDocView(null)}
//         title={`Document: ${selectedDocView?.type || ''}`}
//         size="lg"
//       >
//         {selectedDocView && (
//           <div className="space-y-4">
//             {selectedDocView.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
//               <img
//                 src={selectedDocView.url}
//                 alt="Document"
//                 className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
//               />
//             ) : (
//               <iframe
//                 src={selectedDocView.url}
//                 className="w-full h-[500px] rounded-lg border border-gray-200 dark:border-gray-700"
//               />
//             )}
//             <div className="flex gap-2">
//               <a
//                 href={selectedDocView.url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
//               >
//                 <ExternalLink size={16} /> Open in New Tab
//               </a>
//               <button
//                 onClick={() => setSelectedDocView(null)}
//                 className="btn-secondary text-sm flex-1"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default PartnerManagement;




















import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Eye,
  Download,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Award,
  DollarSign,
  BarChart3,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Filter,
  Building2,
  Briefcase,
  Star,
  StarOff,
  Activity,
  UserCheck,
  UserX,
  Wallet,
  BookOpen,
  GraduationCap,
  Crown,
  Sparkles,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Shield,
  Loader2,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

interface KYCImage {
  url: string;
  alt: string;
}

interface Partner {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  role: string;
  createdAt: string;
  kycStatus: string;
  kycRejectionReason?: string;
  kycVerifiedAt?: string;
  kycVerifiedBy?: { firstName: string; lastName: string; email: string };
  kycDocuments?: {
    _id: string;
    type: string;
    url: string;
    fileName: string;
    uploadedAt: string;
    verified: boolean;
    comments: string;
  }[];
  partnerDetails?: {
    companyName: string;
    companyWebsite: string;
    gstNumber: string;
    panNumber: string;
    commissionRate: number;
    kycVerified: boolean;
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    bankDetails?: {
      accountName: string;
      accountNumber: string;
      ifscCode: string;
      bankName: string;
      branchName: string;
    };
  };
  plan?: {
    plan: string;
    maxCourses: number;
    price: number;
    status: string;
    isTrial: boolean;
    endDate: string;
  };
  stats?: {
    totalLeads: number;
    convertedLeads: number;
    totalAdmissions: number;
    totalCourses: number;
    publishedCourses: number;
    totalRevenue: number;
    certificatesIssued: number;
    conversionRate: number;
    activeStudents: number;
    completedStudents: number;
  };
}

interface PartnerStats {
  total: number;
  active: number;
  pending: number;
  approved: number;
  rejected: number;
  suspended: number;
  totalLeads: number;
  totalRevenue: number;
  totalCourses: number;
}

const PartnerManagement: React.FC = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [stats, setStats] = useState<PartnerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [kycFilter, setKycFilter] = useState<string>('');
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [showKycDocsModal, setShowKycDocsModal] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [expandedFilters, setExpandedFilters] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [selectedDocView, setSelectedDocView] = useState<{ url: string; type: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch partners
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 20,
        search,
        role: 'partner',
      };
      if (statusFilter) params.status = statusFilter;
      if (sortField) params.sort = `${sortOrder === 'desc' ? '-' : ''}${sortField}`;

      const res = await api.get('/users', { params });
      
      const enrichedPartners = await Promise.all(
        res.data.data.map(async (partner: any) => {
          try {
            const statsRes = await api.get(`/partner/admin-stats/${partner._id}`);
            return {
              ...partner,
              stats: statsRes.data.data,
            };
          } catch {
            return {
              ...partner,
              stats: {
                totalLeads: 0,
                convertedLeads: 0,
                totalAdmissions: 0,
                totalCourses: 0,
                publishedCourses: 0,
                totalRevenue: 0,
                certificatesIssued: 0,
                conversionRate: 0,
                activeStudents: 0,
                completedStudents: 0,
              },
            };
          }
        })
      );

      setPartners(enrichedPartners);
      setPagination(res.data.pagination);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/partner/admin-stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to load partner stats', err);
    }
  };

  useEffect(() => {
    fetchPartners();
    fetchStats();
  }, [page, search, statusFilter, sortField, sortOrder]);

  // Update partner KYC status
  const handleKYCApprove = async (partnerId: string) => {
    setUpdatingStatus(partnerId);
    try {
      await api.patch(`/partner/admin-kyc/${partnerId}`, { 
        kycStatus: 'verified',
        reason: '' 
      });
      toast.success('KYC approved successfully!');
      setRejectReason('');
      fetchPartners();
      setShowKycModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve KYC');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleKYCReject = async (partnerId: string) => {
    if (!rejectReason) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setUpdatingStatus(partnerId);
    try {
      await api.patch(`/partner/admin-kyc/${partnerId}`, { 
        kycStatus: 'rejected',
        reason: rejectReason
      });
      toast.success('KYC rejected');
      setRejectReason('');
      fetchPartners();
      setShowKycModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject KYC');
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Update partner status
  const updatePartnerStatus = async (partnerId: string, status: string) => {
    setUpdatingStatus(partnerId);
    try {
      await api.put(`/users/${partnerId}`, { status });
      toast.success(`Partner status updated to ${status}`);
      fetchPartners();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'KYC', 'Plan', 'Courses', 'Leads', 'Revenue', 'Students', 'Joined Date'];
    const rows = partners.map(p => [
      `${p.firstName} ${p.lastName}`,
      p.email,
      p.phone || '—',
      p.partnerDetails?.companyName || '—',
      p.status,
      p.kycStatus || 'pending',
      p.plan?.plan || 'Trial',
      p.stats?.totalCourses || 0,
      p.stats?.totalLeads || 0,
      p.stats?.totalRevenue ? `₹${p.stats.totalRevenue.toFixed(2)}` : '—',
      p.stats?.activeStudents || 0,
      new Date(p.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partners_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export started!');
  };

  // View partner details
  const viewPartnerDetails = async (partner: Partner) => {
    try {
      const res = await api.get(`/users/${partner._id}`);
      setSelectedPartner({
        ...partner,
        ...res.data.data,
      });
    } catch (err) {
      setSelectedPartner(partner);
    }
    setShowDetailsModal(true);
  };

  const getStatusBadgeVariant = (status: string): any => {
    const map: Record<string, any> = {
      'active': 'success',
      'pending': 'warning',
      'approved': 'success',
      'rejected': 'danger',
      'suspended': 'danger',
      'inactive': 'default',
    };
    return map[status] || 'default';
  };

  const getKYCStatusBadge = (status: string): any => {
    const map: Record<string, any> = {
      'pending': 'default',
      'submitted': 'warning',
      'verified': 'success',
      'rejected': 'danger',
    };
    return map[status] || 'default';
  };

  const getKYCStatusLabel = (status: string): string => {
    const map: Record<string, string> = {
      'pending': '⏳ Pending',
      'submitted': '📤 Submitted',
      'verified': '✅ Verified',
      'rejected': '❌ Rejected',
    };
    return map[status] || status;
  };

  const getPlanBadge = (plan: string): any => {
    const map: Record<string, any> = {
      'trial': 'default',
      'prime': 'info',
      'upgrade': 'primary',
      'premium': 'success',
    };
    return map[plan] || 'default';
  };

  const getDocumentTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      'pan_card': 'PAN Card',
      'aadhar_card': 'Aadhar Card',
      'gst_certificate': 'GST Certificate',
      'business_registration': 'Business Registration',
      'bank_statement': 'Bank Statement',
      'address_proof': 'Address Proof',
      'id_proof': 'ID Proof',
      'company_letterhead': 'Company Letterhead',
      'profile_photo': 'Profile Photo',
      'other': 'Other Document',
    };
    return map[type] || type;
  };

  const columns: Column<Partner>[] = [
    {
      header: 'Partner',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
            {row.firstName?.[0]}{row.lastName?.[0]}
          </div>
          <div>
            <p className="font-medium text-sm">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Company',
      accessor: (row) => (
        <div>
          <p className="text-sm font-medium">{row.partnerDetails?.companyName || '—'}</p>
          <p className="text-xs text-gray-500">{row.partnerDetails?.companyWebsite || '—'}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: 'KYC',
      accessor: (row) => (
        <Badge variant={getKYCStatusBadge(row.kycStatus || 'pending')}>
          {getKYCStatusLabel(row.kycStatus || 'pending')}
        </Badge>
      ),
    },
    {
      header: 'Plan',
      accessor: (row) => (
        <div>
          <Badge variant={getPlanBadge(row.plan?.plan || 'trial')}>
            {row.plan?.plan || 'Trial'}
          </Badge>
          <p className="text-xs text-gray-500 mt-1">{row.plan?.maxCourses || 1} courses</p>
        </div>
      ),
    },
    {
      header: 'Leads',
      accessor: (row) => (
        <div className="text-center">
          <p className="font-semibold">{row.stats?.totalLeads || 0}</p>
          <p className="text-xs text-gray-500">{row.stats?.conversionRate || 0}% converted</p>
        </div>
      ),
    },
    {
      header: 'Revenue',
      accessor: (row) => (
        row.stats?.totalRevenue ? (
          <span className="font-semibold text-green-600">₹{row.stats.totalRevenue.toFixed(2)}</span>
        ) : (
          <span className="text-gray-400 text-xs">—</span>
        )
      ),
    },
    {
      header: 'Students',
      accessor: (row) => (
        <div className="text-center">
          <p className="font-semibold">{row.stats?.activeStudents || 0}</p>
          <p className="text-xs text-gray-500">{row.stats?.completedStudents || 0} completed</p>
        </div>
      ),
    },
    {
      header: 'Joined',
      accessor: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => viewPartnerDetails(row)}
            className="btn-secondary text-xs px-2 py-1.5 flex items-center gap-1"
          >
            <Eye size={14} /> View
          </button>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                updatePartnerStatus(row._id, e.target.value);
                e.target.value = '';
              }
            }}
            className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <option value="">Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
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
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 size={24} className="text-primary-600" />
            Partner Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage all partners, their plans, and performance
          </p>
        </div>
        <button onClick={exportToCSV} className="btn-secondary inline-flex items-center gap-2">
          <Download size={18} /> Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <StatCard label="Total Partners" value={stats.total} icon={Users} />
          <StatCard
            label="Active"
            value={stats.active}
            icon={CheckCircle}
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
          />
          <StatCard
            label="Pending KYC"
            value={stats.pending}
            icon={Clock}
            color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
          />
          <StatCard
            label="Total Leads"
            value={stats.totalLeads}
            icon={TrendingUp}
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
          />
          <StatCard
            label="Total Revenue"
            value={`₹${(stats.totalRevenue || 0).toLocaleString()}`}
            icon={DollarSign}
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
          />
          <StatCard
            label="Total Courses"
            value={stats.totalCourses || 0}
            icon={BookOpen}
            color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
          />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <button
          onClick={() => setExpandedFilters(!expandedFilters)}
          className="flex items-center justify-between w-full text-left font-medium"
        >
          <span className="flex items-center gap-2">
            <Filter size={18} /> Filters & Search
          </span>
          {expandedFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        <div className={`mt-4 space-y-3 ${expandedFilters ? 'block' : 'hidden'}`}>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or company..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto min-w-[130px]"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value)}
              className="input-field w-auto min-w-[130px]"
            >
              <option value="">All KYC</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Sort by:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value)}
              className="bg-transparent border-none text-sm focus:ring-0"
            >
              <option value="createdAt">Joined Date</option>
              <option value="firstName">Name</option>
              <option value="stats.totalLeads">Leads</option>
              <option value="stats.totalRevenue">Revenue</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="text-primary-600"
            >
              {sortOrder === 'desc' ? '↓ Descending' : '↑ Ascending'}
            </button>
          </div>
        </div>
      </div>

      {/* Partners Table */}
      <DataTable
        columns={columns}
        data={partners}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No partners found. Try adjusting your filters."
      />

      {/* Partner Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedPartner(null);
        }}
        title={`Partner Details: ${selectedPartner?.firstName} ${selectedPartner?.lastName}`}
        size="lg"
      >
        {selectedPartner && (
          <div className="space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Basic Info */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-semibold">{selectedPartner.firstName} {selectedPartner.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{selectedPartner.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-medium">{selectedPartner.phone || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadgeVariant(selectedPartner.status)}>
                  {selectedPartner.status}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">KYC Status</p>
                <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
                  {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Plan</p>
                <Badge variant={getPlanBadge(selectedPartner.plan?.plan || 'trial')}>
                  {selectedPartner.plan?.plan || 'Trial'}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Joined</p>
                <p className="font-medium">{new Date(selectedPartner.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Courses Used</p>
                <p className="font-medium">{selectedPartner.stats?.totalCourses || 0} / {selectedPartner.plan?.maxCourses || 1}</p>
              </div>
            </div>

            {/* Company Details */}
            {selectedPartner.partnerDetails && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Company Details</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Company:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyName || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Website:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.companyWebsite || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">GST:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.gstNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">PAN:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.panNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Commission:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.commissionRate || 20}%</span>
                  </div>
                  <div>
                    <span className="text-gray-500">KYC:</span>
                    <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
                      {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            {/* Bank Details */}
            {selectedPartner.partnerDetails?.bankDetails && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Bank Details</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Account Name:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.accountName || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Account Number:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.accountNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">IFSC:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.ifscCode || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Bank Name:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.bankName || '—'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">Branch:</span>
                    <span className="ml-2 font-medium">{selectedPartner.partnerDetails.bankDetails.branchName || '—'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* KYC Documents */}
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <FileText size={16} className="text-primary-600" />
                  KYC Documents
                  <Badge variant="default" className="text-xs">
                    {selectedPartner.kycDocuments?.length || 0}
                  </Badge>
                </h4>
                {(selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0) && (
                  <button
                    onClick={() => setShowKycDocsModal(true)}
                    className="text-primary-600 text-xs hover:underline flex items-center gap-1"
                  >
                    <Eye size={14} /> View All
                  </button>
                )}
              </div>

              {selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {selectedPartner.kycDocuments.slice(0, 6).map((doc, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 hover:border-primary-200 transition-colors cursor-pointer"
                      onClick={() => {
                        setSelectedDocView({ url: doc.url, type: doc.type });
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                          {doc.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                            <ImageIcon size={14} />
                          ) : (
                            <FileText size={14} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate capitalize">
                            {getDocumentTypeLabel(doc.type)}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {selectedPartner.kycDocuments.length > 6 && (
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 flex items-center justify-center text-xs text-gray-500">
                      +{selectedPartner.kycDocuments.length - 6} more
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">
                  No KYC documents uploaded yet
                </p>
              )}
            </div>

            {/* Stats */}
            {selectedPartner.stats && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Performance Stats</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                    <p className="text-xs text-gray-500">Courses</p>
                    <p className="text-lg font-bold text-primary-600">{selectedPartner.stats.totalCourses || 0}</p>
                    <p className="text-xs text-gray-400">{selectedPartner.stats.publishedCourses || 0} published</p>
                  </div>
                  <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                    <p className="text-xs text-gray-500">Leads</p>
                    <p className="text-lg font-bold text-blue-600">{selectedPartner.stats.totalLeads || 0}</p>
                    <p className="text-xs text-gray-400">{selectedPartner.stats.conversionRate || 0}% converted</p>
                  </div>
                  <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                    <p className="text-xs text-gray-500">Students</p>
                    <p className="text-lg font-bold text-green-600">{selectedPartner.stats.activeStudents || 0}</p>
                    <p className="text-xs text-gray-400">{selectedPartner.stats.completedStudents || 0} completed</p>
                  </div>
                  <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                    <p className="text-xs text-gray-500">Revenue</p>
                    <p className="text-lg font-bold text-green-600">₹{(selectedPartner.stats.totalRevenue || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-400">{selectedPartner.stats.certificatesIssued || 0} certificates</p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setShowKycModal(true);
                  setRejectReason('');
                }}
                className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
              >
                <Shield size={16} /> Manage KYC
              </button>
              <button
                onClick={() => {
                  window.open(`/admin/courses?partner=${selectedPartner._id}`, '_blank');
                }}
                className="btn-secondary text-sm flex-1 flex items-center justify-center gap-2"
              >
                <BookOpen size={16} /> View Courses
              </button>
              <button
                onClick={() => {
                  window.open(`/admin/leads?partner=${selectedPartner._id}`, '_blank');
                }}
                className="btn-secondary text-sm flex-1 flex items-center justify-center gap-2"
              >
                <Users size={16} /> View Leads
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* KYC Documents Modal */}
      <Modal
        isOpen={showKycDocsModal}
        onClose={() => setShowKycDocsModal(false)}
        title={`KYC Documents: ${selectedPartner?.firstName} ${selectedPartner?.lastName}`}
        size="lg"
      >
        {selectedPartner && selectedPartner.kycDocuments && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedPartner.kycDocuments.map((doc, index) => (
                <div
                  key={index}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium capitalize">{getDocumentTypeLabel(doc.type)}</p>
                      <p className="text-xs text-gray-500">
                        Uploaded: {new Date(doc.uploadedAt).toLocaleString()}
                      </p>
                      {doc.verified && (
                        <Badge variant="success" className="text-xs mt-1">✅ Verified</Badge>
                      )}
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-800 p-1 rounded hover:bg-primary-50 transition-colors"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                  <div className="mt-2">
                    {doc.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <img
                        src={doc.url}
                        alt={doc.type}
                        className="w-full h-32 object-cover rounded-lg border border-gray-100 dark:border-gray-800 cursor-pointer"
                        onClick={() => window.open(doc.url, '_blank')}
                      />
                    ) : (
                      <div
                        className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center cursor-pointer border border-gray-200 dark:border-gray-700"
                        onClick={() => window.open(doc.url, '_blank')}
                      >
                        <FileText size={32} className="text-gray-400" />
                        <span className="ml-2 text-sm text-gray-500">Click to view</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* KYC Update Modal */}
      <Modal
        isOpen={showKycModal}
        onClose={() => {
          setShowKycModal(false);
          setRejectReason('');
        }}
        title="Update KYC Status"
        size="md"
      >
        {selectedPartner && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <p className="font-medium">{selectedPartner.firstName} {selectedPartner.lastName}</p>
              <p className="text-sm text-gray-500">{selectedPartner.email}</p>
              <p className="text-sm text-gray-500">{selectedPartner.partnerDetails?.companyName || '—'}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm text-gray-500">Current KYC:</span>
                <Badge variant={getKYCStatusBadge(selectedPartner.kycStatus || 'pending')}>
                  {getKYCStatusLabel(selectedPartner.kycStatus || 'pending')}
                </Badge>
              </div>
              {selectedPartner.kycStatus === 'rejected' && selectedPartner.kycRejectionReason && (
                <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-xs text-red-600 dark:text-red-400">
                    Previous rejection: {selectedPartner.kycRejectionReason}
                  </p>
                </div>
              )}
              {selectedPartner.kycDocuments && selectedPartner.kycDocuments.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500">Documents: {selectedPartner.kycDocuments.length} uploaded</p>
                </div>
              )}
            </div>

            {/* Rejection Reason Input */}
            <div>
              <label className="label-field">Rejection Reason (if rejecting)</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                className="input-field"
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleKYCApprove(selectedPartner._id)}
                disabled={updatingStatus === selectedPartner._id}
                className="flex-1 btn-success text-sm flex items-center justify-center gap-2"
              >
                {updatingStatus === selectedPartner._id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <CheckCircle size={16} />
                )}
                Approve
              </button>
              <button
                onClick={() => handleKYCReject(selectedPartner._id)}
                disabled={updatingStatus === selectedPartner._id || !rejectReason}
                className="flex-1 btn-danger text-sm flex items-center justify-center gap-2"
              >
                {updatingStatus === selectedPartner._id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <XCircle size={16} />
                )}
                Reject
              </button>
            </div>
            <button
              onClick={() => {
                setShowKycModal(false);
                setRejectReason('');
              }}
              className="btn-secondary w-full text-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </Modal>

      {/* Document Preview Modal */}
      <Modal
        isOpen={!!selectedDocView}
        onClose={() => setSelectedDocView(null)}
        title={`Document: ${selectedDocView?.type || ''}`}
        size="lg"
      >
        {selectedDocView && (
          <div className="space-y-4">
            {selectedDocView.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
              <img
                src={selectedDocView.url}
                alt="Document"
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
              />
            ) : (
              <iframe
                src={selectedDocView.url}
                className="w-full h-[500px] rounded-lg border border-gray-200 dark:border-gray-700"
              />
            )}
            <div className="flex gap-2">
              <a
                href={selectedDocView.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
              >
                <ExternalLink size={16} /> Open in New Tab
              </a>
              <button
                onClick={() => setSelectedDocView(null)}
                className="btn-secondary text-sm flex-1"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PartnerManagement;