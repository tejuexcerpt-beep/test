import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Filter,
  Users,
  Phone,
  MessageCircle,
  ChevronRight,
  Loader2,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  Download,
  RefreshCw,
  CheckCircle,
  Clock,
  AlertCircle,
  UserCheck,
  PhoneCall,
  Calendar,
  User,
  Star,
  StarOff,
  MoreVertical,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import DataTable, { Column } from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";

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
    phone?: string;
    firstName?: string;
    lastName?: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
  crm?: {
    callStatus: string;
    temperature: string;
    callCount: number;
    followUpDate: string;
    lastCalledAt: string;
  };
}

interface FilterOptions {
  status: string[];
  priority: string[];
  category: string[];
  dateRange: {
    start: string;
    end: string;
  };
  search: string;
  assignedTo: string;
  callStatus: string;
  temperature: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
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

const CRMSupport: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [telecallers, setTelecallers] = useState<any[]>([]);
  const [selectedTelecaller, setSelectedTelecaller] = useState<string>("");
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

  const [filters, setFilters] = useState<FilterOptions>({
    status: [],
    priority: [],
    category: [],
    dateRange: { start: "", end: "" },
    search: "",
    assignedTo: "",
    callStatus: "",
    temperature: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // Fetch tickets with filters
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

        if (filters.search) params.append("search", filters.search);
        if (filters.status.length)
          params.append("status", filters.status.join(","));
        if (filters.priority.length)
          params.append("priority", filters.priority.join(","));
        if (filters.category.length)
          params.append("category", filters.category.join(","));
        if (filters.assignedTo) params.append("assignedTo", filters.assignedTo);
        if (filters.callStatus) params.append("callStatus", filters.callStatus);
        if (filters.temperature)
          params.append("temperature", filters.temperature);
        if (filters.dateRange.start)
          params.append("dateFrom", filters.dateRange.start);
        if (filters.dateRange.end)
          params.append("dateTo", filters.dateRange.end);
        if (filters.sortBy) params.append("sortBy", filters.sortBy);
        if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);

        // CORRECT: Use /tickets/crm (not /api/tickets/crm)
        const response = await api.get(`/tickets/crm?${params.toString()}`);

        setTickets(response.data.data || []);
        setFilteredTickets(response.data.data || []);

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
        setFilteredTickets([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters, pagination.limit],
  );

  // Fetch telecallers
  const fetchTelecallers = async () => {
    try {
      // CORRECT: Use /tickets/crm/telecallers
      const response = await api.get("/tickets/crm/telecallers");
      setTelecallers(response.data.data || []);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load telecallers",
      );
    }
  };

  // Assign ticket to telecaller
  const handleAssign = async () => {
    if (!selectedTicketId || !selectedTelecaller) {
      toast.error("Please select a telecaller");
      return;
    }

    try {
      // CORRECT: Use /tickets/crm/:id/assign
      await api.patch(`/tickets/crm/${selectedTicketId}/assign`, {
        assignedTo: selectedTelecaller,
      });
      toast.success("Ticket assigned successfully");
      setShowAssignModal(false);
      setSelectedTelecaller("");
      setSelectedTicketId(null);
      fetchTickets(pagination.page, false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to assign ticket");
    }
  };

  // Record call
  const handleRecordCall = async (ticketId: string, data: any) => {
    try {
      // CORRECT: Use /tickets/crm/:id/call
      await api.post(`/tickets/crm/${ticketId}/call`, data);
      toast.success("Call recorded successfully");
      fetchTickets(pagination.page, false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to record call");
    }
  };

  // Add note
  const handleAddNote = async (ticketId: string, content: string) => {
    try {
      // CORRECT: Use /tickets/crm/:id/notes
      await api.post(`/tickets/crm/${ticketId}/notes`, { content });
      toast.success("Note added successfully");
      fetchTickets(pagination.page, false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add note");
    }
  };

  // Update call status
  const handleUpdateCallStatus = async (
    ticketId: string,
    callStatus: string,
    temperature: string,
  ) => {
    try {
      // CORRECT: Use /tickets/crm/:id/call-status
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

  // Export tickets
  const handleExport = () => {
    const csvData = filteredTickets.map((t) => ({
      "Ticket #": t.ticketNumber,
      Subject: t.subject,
      Category: t.category,
      Priority: t.priority,
      Status: t.status,
      Student: t.userId?.firstName + " " + t.userId?.lastName || "N/A",
      Email: t.userId?.email || "N/A",
      Phone: t.userId?.phone || "N/A",
      Messages: t.messages?.length || 0,
      "Assigned To": t.assignedTo?.name || "Unassigned",
      "Call Status": t.crm?.callStatus || "Not Contacted",
      Temperature: t.crm?.temperature || "Cold",
      "Call Count": t.crm?.callCount || 0,
      Created: new Date(t.createdAt).toLocaleString(),
      Resolved: t.resolvedAt ? new Date(t.resolvedAt).toLocaleString() : "N/A",
    }));

    const headers = Object.keys(csvData[0] || {});
    const csv = [
      headers.join(","),
      ...csvData.map((row) =>
        headers.map((h) => `"${row[h as keyof typeof row]}"`).join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tickets_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Tickets exported successfully");
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status: [],
      priority: [],
      category: [],
      dateRange: { start: "", end: "" },
      search: "",
      assignedTo: "",
      callStatus: "",
      temperature: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  };

  // Navigate to chat
  const openChat = (ticketId: string) => {
    navigate(`/crm/support/${ticketId}`);
  };

  // Open assign modal
  const openAssignModal = async (ticketId: string) => {
    setSelectedTicketId(ticketId);
    await fetchTelecallers();
    setShowAssignModal(true);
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

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchTickets(page, true);
  };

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
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {r.userId?.firstName || ""} {r.userId?.lastName || ""}
          </div>
        </div>
      ),
      className: "min-w-[200px]",
    },
    {
      header: "Category",
      accessor: (r) => (
        <span className="text-sm capitalize text-gray-600 dark:text-gray-400">
          {getCategoryLabel(r.category)}
        </span>
      ),
      className: "min-w-[100px]",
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
      header: "Status",
      accessor: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
              r.status === "open"
                ? "bg-blue-500 animate-pulse"
                : r.status === "in_progress"
                  ? "bg-yellow-500 animate-pulse"
                  : r.status === "pending_user"
                    ? "bg-orange-500"
                    : r.status === "resolved"
                      ? "bg-green-500"
                      : "bg-gray-500"
            }`}
          />
          {r.status.replace("_", " ")}
        </span>
      ),
      className: "min-w-[120px]",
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
      className: "min-w-[80px]",
    },
    {
      header: "Assigned To",
      accessor: (r) => (
        <div className="text-sm">
          {r.assignedTo ? (
            <span className="text-gray-700 dark:text-gray-300">
              {r.assignedTo.name}
            </span>
          ) : (
            <span className="text-gray-400 dark:text-gray-500">Unassigned</span>
          )}
        </div>
      ),
      className: "min-w-[120px]",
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
      className: "min-w-[120px]",
    },
    {
      header: "Actions",
      accessor: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openChat(r._id)}
            className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors text-indigo-600 dark:text-indigo-400"
            title="View Chat"
          >
            <MessageCircle size={16} />
          </button>
          <button
            onClick={() => openAssignModal(r._id)}
            className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors text-green-600 dark:text-green-400"
            title="Assign Telecaller"
          >
            <UserCheck size={16} />
          </button>
          <button
            onClick={() => {
              const statuses = [
                "not_contacted",
                "contacted",
                "interested",
                "not_interested",
                "follow_up",
                "converted",
                "lost",
              ];
              const currentIndex = statuses.indexOf(
                r.crm?.callStatus || "not_contacted",
              );
              const nextIndex = (currentIndex + 1) % statuses.length;
              handleUpdateCallStatus(
                r._id,
                statuses[nextIndex],
                r.crm?.temperature || "cold",
              );
            }}
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors text-blue-600 dark:text-blue-400"
            title="Quick Update Status"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      ),
      className: "min-w-[140px]",
    },
  ];

  // Skeleton Loader
  const SkeletonLoader = () => (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase text-gray-500 dark:text-gray-400">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <th
                  key={i}
                  className="px-4 py-3 font-semibold whitespace-nowrap"
                >
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <tr
                key={i}
                className="border-t border-gray-100 dark:border-gray-800"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((j) => (
                  <td key={j} className="px-4 py-3">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              Support Management
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Manage student support tickets and assignments
            </p>
          </div>
        </div>
        <SkeletonLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
            Support Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Manage student support tickets and assignments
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
                ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {(filters.status.length > 0 ||
              filters.priority.length > 0 ||
              filters.category.length > 0) && (
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
            )}
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors inline-flex items-center gap-2"
          >
            <Download size={16} />
            Export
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
          <div className="text-2xl whitespace-nowrap font-bold text-yellow-600 dark:text-yellow-400">
            {stats.inProgress}
          </div>
          <div className="text-xs whitespace-nowrap text-gray-500 dark:text-gray-400">
            In Progress
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl whitespace-nowrap font-bold text-green-600 dark:text-green-400">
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
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {stats.unassigned}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Unassigned
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {stats.converted}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Converted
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

          <div className="flex my-3   lg:flex-row flex-col gap-4 flex-wrap ">
            {/* Status Filter */}
            <div className="border p-2 rounded-lg border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <div className="flex whitespace-nowrap flex-wrap gap-1.5">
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
                        ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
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
                        ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className="border p-2 rounded-lg border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "technical",
                  "billing",
                  "course",
                  "certificate",
                  "account",
                  "other",
                ].map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      const current = filters.category;
                      const updated = current.includes(category)
                        ? current.filter((c) => c !== category)
                        : [...current, category];
                      setFilters({ ...filters, category: updated });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filters.category.includes(category)
                        ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {category}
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
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="hot">Hot</option>
                <option value="warm">Warm</option>
                <option value="cold">Cold</option>
              </select>
            </div>

            {/* Assigned To Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Assigned To
              </label>
              <select
                value={filters.assignedTo}
                onChange={(e) =>
                  setFilters({ ...filters, assignedTo: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="unassigned">Unassigned</option>
                <option value="me">Assigned to Me</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date Range
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      dateRange: {
                        ...filters.dateRange,
                        start: e.target.value,
                      },
                    })
                  }
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <span className="text-gray-400">to</span>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      dateRange: { ...filters.dateRange, end: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters({ ...filters, sortBy: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="createdAt">Created Date</option>
                <option value="priority">Priority</option>
                <option value="status">Status</option>
                <option value="ticketNumber">Ticket Number</option>
                <option value="crm.callCount">Call Count</option>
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
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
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
        data={filteredTickets}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        emptyMessage={
          filters.search ||
          filters.status.length > 0 ||
          filters.priority.length > 0 ||
          filters.category.length > 0
            ? "No tickets match your filters"
            : "No support tickets available"
        }
      />

      {/* Assign Telecaller Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setSelectedTelecaller("");
          setSelectedTicketId(null);
        }}
        title="Assign Telecaller"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Select Telecaller
            </label>
            <select
              value={selectedTelecaller}
              onChange={(e) => setSelectedTelecaller(e.target.value)}
              className="w-full input-field rounded-xl"
            >
              <option value="">Select a telecaller...</option>
              {telecallers.map((telecaller) => (
                <option key={telecaller._id} value={telecaller._id}>
                  {telecaller.firstName} {telecaller.lastName} (
                  {telecaller.role}) - {telecaller.assignedTickets || 0} tickets
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                setShowAssignModal(false);
                setSelectedTelecaller("");
                setSelectedTicketId(null);
              }}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleAssign}
              disabled={!selectedTelecaller}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Assign
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CRMSupport;
