import React, { useEffect, useState, useCallback } from "react";
import {
  Phone,
  RefreshCw,
  Calendar,
  User,
  Loader2,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  UserCheck,
  Users,
  Search,
  Filter,
  Eye,
  PhoneOff,
  UserX,
  Mail,
  Activity,
  Briefcase,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import DataTable, { Column } from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";
import Loader from "../../components/common/Loader";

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
  userId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    firstName?: string;
    lastName?: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  crm?: {
    callStatus: string;
    temperature: string;
    callCount: number;
    followUpDate: string;
    lastCalledAt: string;
    notes: any[];
  };
}

interface Stats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  urgent: number;
  unassigned: number;
  converted: number;
  interested: number;
}

interface FilterOptions {
  status: string[];
  priority: string[];
  category: string[];
  search: string;
  callStatus: string;
  temperature: string;
}

const TelecallerSupport: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [callForm, setCallForm] = useState({
    status: "contacted",
    temperature: "warm",
    notes: "",
    followUpDate: "",
  });
  const [stats, setStats] = useState<Stats>({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    urgent: 0,
    unassigned: 0,
    converted: 0,
    interested: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 20,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [filters, setFilters] = useState<FilterOptions>({
    status: [],
    priority: [],
    category: [],
    search: "",
    callStatus: "",
    temperature: "",
  });

  // Fetch tickets assigned to this telecaller
  const fetchTickets = useCallback(
    async (page = 1, showLoading = true) => {
      try {
        if (showLoading) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const params = new URLSearchParams();
        params.append("page", page.toString());
        params.append("limit", pagination.limit.toString());
        params.append("assignedTo", "me");

        if (filters.search) params.append("search", filters.search);
        if (filters.status.length)
          params.append("status", filters.status.join(","));
        if (filters.priority.length)
          params.append("priority", filters.priority.join(","));
        if (filters.category.length)
          params.append("category", filters.category.join(","));
        if (filters.callStatus) params.append("callStatus", filters.callStatus);
        if (filters.temperature)
          params.append("temperature", filters.temperature);

        const response = await api.get(`/tickets/crm?${params.toString()}`);

        setTickets(response.data.data || []);

        if (response.data.stats) {
          setStats(response.data.stats);
        }

        if (response.data.pagination) {
          setPagination({
            page: response.data.pagination.page || 1,
            pages: response.data.pagination.pages || 1,
            total: response.data.pagination.total || 0,
            limit: response.data.pagination.limit || 20,
          });
        }
      } catch (error: any) {
        console.error("Error fetching tickets:", error);
        toast.error(error.response?.data?.message || "Failed to load tickets");
        setTickets([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters, pagination.limit],
  );

  // Record a call
  const handleRecordCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setIsSubmitting(true);
    try {
      await api.post(`/tickets/crm/${selectedTicket._id}/call`, {
        status: callForm.status,
        temperature: callForm.temperature,
        notes: callForm.notes,
        followUpDate: callForm.followUpDate || undefined,
      });

      toast.success("Call recorded successfully!");
      setShowCallModal(false);
      setCallForm({
        status: "contacted",
        temperature: "warm",
        notes: "",
        followUpDate: "",
      });
      fetchTickets(pagination.page, false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to record call");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update call status
  const handleUpdateCallStatus = async (
    ticketId: string,
    callStatus: string,
    temperature: string,
  ) => {
    try {
      await api.patch(`/tickets/crm/${ticketId}/call-status`, {
        callStatus,
        temperature,
      });
      toast.success("Call status updated");
      fetchTickets(pagination.page, false);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to update call status",
      );
    }
  };

  // Open call modal
  const openCallModal = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setCallForm({
      status: ticket.crm?.callStatus || "contacted",
      temperature: ticket.crm?.temperature || "warm",
      notes: "",
      followUpDate: ticket.crm?.followUpDate
        ? new Date(ticket.crm.followUpDate).toISOString().slice(0, 16)
        : "",
    });
    setShowCallModal(true);
  };

  // View ticket details
  const viewDetails = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setShowDetailsModal(true);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status: [],
      priority: [],
      category: [],
      search: "",
      callStatus: "",
      temperature: "",
    });
  };

  // Initial fetch
  useEffect(() => {
    fetchTickets(1, true);
  }, []);

  // Re-fetch when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTickets(1, false);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters]);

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

  const getCallStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      not_contacted:
        "bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400",
      contacted:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      interested:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      not_interested:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      follow_up:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      converted:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      lost: "bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400",
    };
    return colors[status] || colors.not_contacted;
  };

  const getTemperatureColor = (temp: string) => {
    const colors: Record<string, string> = {
      hot: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      warm: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      cold: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    };
    return colors[temp] || colors.cold;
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
      className: "min-w-[180px]",
    },
    {
      header: "Student",
      accessor: (r) => (
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {r.userId?.firstName || ""} {r.userId?.lastName || ""}
          </div>
          {r.userId?.phone && (
            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <Phone size={12} />
              {r.userId.phone}
            </div>
          )}
        </div>
      ),
      className: "min-w-[150px]",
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
      className: "min-w-[100px]",
    },
    {
      header: "Call Status",
      accessor: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getCallStatusColor(r.crm?.callStatus || "not_contacted")}`}
        >
          {(r.crm?.callStatus || "not_contacted").replace("_", " ")}
        </span>
      ),
      className: "min-w-[100px]",
    },
    {
      header: "Temp",
      accessor: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getTemperatureColor(r.crm?.temperature || "cold")}`}
        >
          {r.crm?.temperature || "Cold"}
        </span>
      ),
      className: "min-w-[80px]",
    },
    {
      header: "Calls",
      accessor: (r) => (
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {r.crm?.callCount || 0}
        </div>
      ),
      className: "min-w-[60px]",
    },
    {
      header: "Follow-up",
      accessor: (r) => (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {r.crm?.followUpDate
            ? new Date(r.crm.followUpDate).toLocaleDateString()
            : "—"}
        </div>
      ),
      className: "min-w-[100px]",
    },
    {
      header: "Actions",
      accessor: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => viewDetails(r)}
            className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors text-indigo-600 dark:text-indigo-400"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => openCallModal(r)}
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors text-blue-600 dark:text-blue-400"
            title="Record Call"
          >
            <PhoneIncoming size={16} />
          </button>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                const [status, temp] = e.target.value.split("|");
                handleUpdateCallStatus(r._id, status, temp);
                e.target.value = "";
              }
            }}
            className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <option value="">Quick Update</option>
            <option value="contacted|cold">Contacted - Cold</option>
            <option value="contacted|warm">Contacted - Warm</option>
            <option value="contacted|hot">Contacted - Hot</option>
            <option value="interested|cold">Interested - Cold</option>
            <option value="interested|warm">Interested - Warm</option>
            <option value="interested|hot">Interested - Hot</option>
            <option value="not_interested|cold">Not Interested</option>
            <option value="follow_up|cold">Follow Up - Cold</option>
            <option value="follow_up|warm">Follow Up - Warm</option>
            <option value="follow_up|hot">Follow Up - Hot</option>
            <option value="converted|hot">✅ Converted</option>
            <option value="lost|cold">❌ Lost</option>
          </select>
        </div>
      ),
      className: "min-w-[200px]",
    },
  ];

  if (loading) {
    return <Loader size={48} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Phone size={24} className="text-teal-600" />
            My Assigned Tickets
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            View and manage tickets assigned to you by CRM
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => fetchTickets(pagination.page, false)}
            disabled={refreshing}
            className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 ${
              showFilters
                ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            <Filter size={16} />
            Filters
            {(filters.status.length > 0 ||
              filters.priority.length > 0 ||
              filters.category.length > 0 ||
              filters.callStatus ||
              filters.temperature) && (
              <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
            )}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.total}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {stats.open}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Open</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {stats.inProgress}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            In Progress
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {stats.resolved}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Resolved
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {stats.urgent}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Urgent</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {stats.converted}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Converted
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {stats.interested}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Interested
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Filters
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetFilters}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                Clear all
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Status Filter */}
            <div className="border p-2 rounded-lg border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "open",
                  "in_progress",
                  "pending_user",
                  "resolved",
                  "closed",
                ].map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      const current = filters.status;
                      const updated = current.includes(status)
                        ? current.filter((s) => s !== status)
                        : [...current, status];
                      setFilters({ ...filters, status: updated });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filters.status.includes(status)
                        ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {status.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Filter */}
            <div className="border p-2 rounded-lg border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priority
              </label>
              <div className="flex flex-wrap gap-1.5">
                {["low", "medium", "high", "urgent"].map((priority) => (
                  <button
                    key={priority}
                    onClick={() => {
                      const current = filters.priority;
                      const updated = current.includes(priority)
                        ? current.filter((p) => p !== priority)
                        : [...current, priority];
                      setFilters({ ...filters, priority: updated });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filters.priority.includes(priority)
                        ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>

            {/* Call Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Call Status
              </label>
              <select
                value={filters.callStatus}
                onChange={(e) =>
                  setFilters({ ...filters, callStatus: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="not_contacted">Not Contacted</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="not_interested">Not Interested</option>
                <option value="follow_up">Follow Up</option>
                <option value="converted">Converted</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            {/* Temperature Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Temperature
              </label>
              <select
                value={filters.temperature}
                onChange={(e) =>
                  setFilters({ ...filters, temperature: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="hot">🔥 Hot</option>
                <option value="warm">🟡 Warm</option>
                <option value="cold">❄️ Cold</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search by ticket number, subject, student name or email..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
        />
        {filters.search && (
          <button
            onClick={() => setFilters({ ...filters, search: "" })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Tickets Table */}
      <DataTable
        columns={columns}
        data={tickets}
        loading={loading}
        pagination={pagination}
        onPageChange={fetchTickets}
        emptyMessage={
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
              <Phone size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {filters.search ||
              filters.status.length > 0 ||
              filters.priority.length > 0 ||
              filters.category.length > 0 ||
              filters.callStatus ||
              filters.temperature
                ? "No tickets match your filters"
                : "No tickets assigned to you yet"}
            </p>
            {(filters.search ||
              filters.status.length > 0 ||
              filters.priority.length > 0 ||
              filters.category.length > 0 ||
              filters.callStatus ||
              filters.temperature) && (
              <button
                onClick={resetFilters}
                className="mt-3 text-teal-600 hover:text-teal-800 dark:text-teal-400 text-sm font-medium"
              >
                Clear filters →
              </button>
            )}
          </div>
        }
      />

      {/* Record Call Modal */}
      <Modal
        isOpen={showCallModal}
        onClose={() => {
          setShowCallModal(false);
          setSelectedTicket(null);
          setCallForm({
            status: "contacted",
            temperature: "warm",
            notes: "",
            followUpDate: "",
          });
        }}
        title={
          <div className="flex items-center gap-2">
            <PhoneCall size={20} className="text-teal-500" />
            <span>Record Call</span>
          </div>
        }
        size="md"
      >
        {selectedTicket && (
          <form onSubmit={handleRecordCall} className="space-y-4">
            {/* Student Info */}
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600 font-semibold">
                  {selectedTicket.userId?.firstName?.[0] ||
                    selectedTicket.userId?.name?.[0] ||
                    "U"}
                </div>
                <div>
                  <p className="font-medium">
                    {selectedTicket.userId?.firstName || ""}{" "}
                    {selectedTicket.userId?.lastName || ""}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span>{selectedTicket.userId?.email}</span>
                    {selectedTicket.userId?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={14} />
                        {selectedTicket.userId.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <span className="font-medium">Ticket:</span> #
                {selectedTicket.ticketNumber} - {selectedTicket.subject}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Call Status</label>
                <select
                  value={callForm.status}
                  onChange={(e) =>
                    setCallForm({ ...callForm, status: e.target.value })
                  }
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
                  value={callForm.temperature}
                  onChange={(e) =>
                    setCallForm({ ...callForm, temperature: e.target.value })
                  }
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
                value={callForm.notes}
                onChange={(e) =>
                  setCallForm({ ...callForm, notes: e.target.value })
                }
                className="input-field"
                rows={3}
                placeholder="Summary of the call..."
              />
            </div>

            <div>
              <label className="label-field">Follow-up Date</label>
              <input
                type="datetime-local"
                value={callForm.followUpDate}
                onChange={(e) =>
                  setCallForm({ ...callForm, followUpDate: e.target.value })
                }
                className="input-field"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCallModal(false);
                  setSelectedTicket(null);
                  setCallForm({
                    status: "contacted",
                    temperature: "warm",
                    notes: "",
                    followUpDate: "",
                  });
                }}
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white rounded-xl font-medium shadow-lg shadow-teal-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <PhoneCall size={18} />
                    Save Call Record
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Ticket Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTicket(null);
        }}
        title="Ticket Details"
        size="lg"
      >
        {selectedTicket && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Ticket Number</p>
                <p className="font-mono text-sm font-medium">
                  #{selectedTicket.ticketNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Subject</p>
                <p className="font-medium">{selectedTicket.subject}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Student</p>
                <p className="font-medium">
                  {selectedTicket.userId?.firstName || ""}{" "}
                  {selectedTicket.userId?.lastName || ""}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Contact</p>
                <p className="font-medium">{selectedTicket.userId?.email}</p>
                {selectedTicket.userId?.phone && (
                  <p className="text-sm text-gray-500">
                    {selectedTicket.userId.phone}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500">Priority</p>
                <Badge variant={
                  selectedTicket.priority === 'urgent' ? 'danger' :
                  selectedTicket.priority === 'high' ? 'warning' :
                  selectedTicket.priority === 'medium' ? 'info' :
                  'default'
                }>
                  {selectedTicket.priority}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={
                  selectedTicket.status === 'resolved' ? 'success' :
                  selectedTicket.status === 'closed' ? 'default' :
                  selectedTicket.status === 'open' ? 'info' :
                  'warning'
                }>
                  {selectedTicket.status.replace('_', ' ')}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Call Status</p>
                <Badge variant={
                  selectedTicket.crm?.callStatus === 'converted' ? 'success' :
                  selectedTicket.crm?.callStatus === 'interested' ? 'info' :
                  selectedTicket.crm?.callStatus === 'follow_up' ? 'warning' :
                  selectedTicket.crm?.callStatus === 'lost' ? 'danger' :
                  'default'
                }>
                  {selectedTicket.crm?.callStatus?.replace('_', ' ') || 'Not Contacted'}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Temperature</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTemperatureColor(selectedTicket.crm?.temperature || 'cold')}`}>
                  {selectedTicket.crm?.temperature || 'Cold'}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Call Count</p>
                <p className="font-medium">{selectedTicket.crm?.callCount || 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Follow-up Date</p>
                <p className="font-medium">
                  {selectedTicket.crm?.followUpDate
                    ? new Date(selectedTicket.crm.followUpDate).toLocaleString()
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p className="font-medium">
                  {new Date(selectedTicket.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Description */}
            {selectedTicket.description && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-500 mb-2">Description</p>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-sm">
                  {selectedTicket.description}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  openCallModal(selectedTicket);
                }}
                className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
              >
                <PhoneCall size={16} />
                Record Call
              </button>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                }}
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

// X icon for closing modals
const X: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = "",
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export default TelecallerSupport;