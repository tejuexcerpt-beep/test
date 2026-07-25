// import React, { useEffect, useState } from 'react';
// import { Plus } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Modal from '../../components/common/Modal';
// import Badge from '../../components/common/Badge';
// import DataTable, { Column } from '../../components/common/DataTable';

// interface Ticket { _id: string; ticketNumber: string; subject: string; category: string; priority: string; status: string; createdAt: string; }

// const StudentSupport: React.FC = () => {
//   const [tickets, setTickets] = useState<Ticket[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [showCreate, setShowCreate] = useState(false);
//   const [form, setForm] = useState({ subject: '', description: '', category: 'technical', priority: 'medium' });

//   const fetchTickets = () => api.get('/tickets').then(res => { setTickets(res.data.data); setLoading(false); });
//   useEffect(() => { fetchTickets(); }, []);

//   const handleCreate = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await api.post('/tickets', form);
//       toast.success('Support ticket created. We\'ll respond within 24 hours.');
//       setShowCreate(false);
//       setForm({ subject: '', description: '', category: 'technical', priority: 'medium' });
//       fetchTickets();
//     } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
//   };

//   const columns: Column<Ticket>[] = [
//     { header: '#', accessor: (r) => <span className="font-mono text-xs">{r.ticketNumber}</span> },
//     { header: 'Subject', accessor: (r) => r.subject },
//     { header: 'Category', accessor: (r) => r.category },
//     { header: 'Priority', accessor: (r) => <Badge variant={r.priority === 'urgent' ? 'danger' : r.priority === 'high' ? 'warning' : 'default'}>{r.priority}</Badge> },
//     { header: 'Status', accessor: (r) => <Badge variant={r.status === 'resolved' ? 'success' : r.status === 'open' ? 'info' : 'default'}>{r.status}</Badge> },
//     { header: 'Created', accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
//   ];

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold">Support Center</h1>
//           <p className="text-gray-500 dark:text-gray-400 text-sm">Get help with courses, payments, or technical issues</p>
//         </div>
//         <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18}/> New Ticket</button>
//       </div>
//       <DataTable columns={columns} data={tickets} loading={loading} emptyMessage="No support tickets yet."/>
//       <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Support Ticket">
//         <form onSubmit={handleCreate} className="space-y-3">
//           <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field"/>
//           <textarea required placeholder="Describe your issue..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows={4}/>
//           <div className="grid grid-cols-2 gap-3">
//             <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
//               {['technical', 'billing', 'course', 'certificate', 'account', 'other'].map(c => <option key={c} value={c}>{c}</option>)}
//             </select>
//             <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field">
//               {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p}</option>)}
//             </select>
//           </div>
//           <button type="submit" className="btn-primary w-full">Submit Ticket</button>
//         </form>
//       </Modal>
//     </div>
//   );
// };
// export default StudentSupport;











import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  MessageCircle,
  RefreshCw,
  Calendar,
  User,
  Loader2,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Modal from "../../components/common/Modal";
import DataTable, { Column } from "../../components/common/DataTable";

interface Message {
  _id?: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  content: string;
  isStaff: boolean;
  attachments: { name: string; url: string }[];
  createdAt: string;
}

interface Ticket {
  _id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  resolvedAt?: string;
  closedAt?: string;
  messages: Message[];
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
}

const StudentSupport: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: "technical",
    priority: "medium",
  });

  // Fetch tickets
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tickets");
      const ticketData = res.data.data || [];
      setTickets(ticketData);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load tickets");
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  // Create ticket
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post("/tickets", form);
      toast.success("Support ticket created successfully!");
      setShowCreate(false);
      setForm({
        subject: "",
        description: "",
        category: "technical",
        priority: "medium",
      });
      await fetchTickets();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Navigate to chat
  const openChat = (ticketId: string) => {
    navigate(`/student/support/${ticketId}`);
  };

  // Fetch tickets only once on mount
  useEffect(() => {
    fetchTickets();
  }, []);

  // Helper functions
  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      urgent:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
      high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800",
      medium:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      low: "bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
    };
    return colors[priority] || colors.medium;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      in_progress:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
      pending_user:
        "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800",
      resolved:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
      closed:
        "bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400 border-gray-200 dark:border-gray-700",
    };
    return colors[status] || colors.open;
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      technical: "Technical",
      billing: "Billing",
      course: "Course",
      certificate: "Certificate",
      account: "Account",
      other: "Other",
    };
    return labels[category] || category;
  };

  const columns: Column<Ticket>[] = [
    {
      header: "Ticket",
      accessor: (r) => (
        <div>
          <div className="font-mono text-xs font-medium text-gray-600 dark:text-gray-400">
            #{r.ticketNumber}
          </div>
          <div className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">
            {r.subject}
          </div>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: (r) => (
        <span className="text-sm capitalize text-gray-600 dark:text-gray-400">
          {getCategoryLabel(r.category)}
        </span>
      ),
    },
    {
      header: "Priority",
      accessor: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getPriorityColor(r.priority)}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
              r.priority === "urgent"
                ? "bg-red-500"
                : r.priority === "high"
                  ? "bg-orange-500"
                  : r.priority === "medium"
                    ? "bg-blue-500"
                    : "bg-gray-500"
            }`}
          />
          {r.priority}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}
        >
          {r.status === "open" && (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5 animate-pulse" />
          )}
          {r.status === "in_progress" && (
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse" />
          )}
          {r.status === "pending_user" && (
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5" />
          )}
          {r.status === "resolved" && (
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5" />
          )}
          {r.status === "closed" && (
            <span className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-1.5" />
          )}
          {r.status.replace("_", " ")}
        </span>
      ),
    },
    {
      header: "Messages",
      accessor: (r) => (
        <div className="flex items-center gap-1.5 text-sm">
          <MessageCircle
            size={15}
            className="text-gray-500 dark:text-gray-400"
          />
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {r.messages?.length || 0}
          </span>
        </div>
      ),
    },
    {
      header: "Created",
      accessor: (r) => (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          <div>{new Date(r.createdAt).toLocaleDateString()}</div>
          <div className="text-xs">
            {new Date(r.createdAt).toLocaleTimeString()}
          </div>
        </div>
      ),
    },
    {
      header: "",
      accessor: (r) => (
        <button
          onClick={() => openChat(r._id)}
          className="px-3 py-1.5 text-sm bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors inline-flex items-center gap-1.5"
        >
          <MessageCircle size={14} />
          View
          <ChevronRight size={14} />
        </button>
      ),
    },
  ];

  // Skeleton Loader Component
  const SkeletonLoader = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center gap-2">
          <Loader2 size={18} className="animate-spin text-indigo-500" />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Loading your tickets...
          </span>
        </div>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-3 animate-pulse"
          >
            <div className="flex-1 min-w-0">
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
            </div>
            <div className="hidden sm:block">
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            </div>
            <div className="hidden md:block">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16"></div>
            </div>
            <div className="hidden lg:block">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5"></div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16 mb-1"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
            </div>
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        ))}
      </div>
    </div>
  );

  // Show loading state only on initial load
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              Support Center
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Get help with courses, payments, or technical issues
            </p>
          </div>
          <button
            disabled
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-xl text-sm font-medium cursor-not-allowed"
          >
            <Plus size={18} /> New Ticket
          </button>
        </div>
        <SkeletonLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
            Support Center
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Get help with courses, payments, or technical issues
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200"
        >
          <Plus size={18} /> New Ticket
        </button>
      </div>

      {/* Stats */}
      {tickets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {tickets.length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Tickets
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {tickets.filter((t) => t.status === "open").length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Open</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {
                tickets.filter(
                  (t) =>
                    t.status === "in_progress" || t.status === "pending_user",
                ).length
              }
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              In Progress
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {
                tickets.filter(
                  (t) => t.status === "resolved" || t.status === "closed",
                ).length
              }
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Resolved/Closed
            </div>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      <DataTable
        columns={columns}
        data={tickets}
        loading={false}
        emptyMessage="No support tickets yet. Create your first ticket!"
        emptyAction={
          <button
            onClick={() => setShowCreate(true)}
            className="mt-3 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 text-sm font-medium inline-flex items-center gap-1"
          >
            Create Ticket →
          </button>
        }
      />

      {/* Create Ticket Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Support Ticket"
      >
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              required
              placeholder="Brief subject of your issue"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input-field w-full rounded-xl"
              maxLength={200}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              placeholder="Please describe your issue in detail..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="input-field w-full rounded-xl"
              rows={4}
              maxLength={5000}
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field w-full rounded-xl capitalize"
                disabled={isSubmitting}
              >
                {[
                  "technical",
                  "billing",
                  "course",
                  "certificate",
                  "account",
                  "other",
                ].map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input-field w-full rounded-xl capitalize"
                disabled={isSubmitting}
              >
                {["low", "medium", "high", "urgent"].map((p) => (
                  <option key={p} value={p} className="capitalize">
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Submit Ticket"
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentSupport;
