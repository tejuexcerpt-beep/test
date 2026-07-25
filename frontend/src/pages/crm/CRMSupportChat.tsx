import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Send,
  RefreshCw,
  User,
  Calendar,
  Clock,
  Loader2,
  ChevronLeft,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  Phone,
  Video,
  PhoneCall,
  PhoneOff,
  UserCheck,
  Mail,
  ArrowLeft,
  CheckCheck,
  MoreVertical,
  Star,
  StarOff,
  Users,
  Activity,
  UserCircle,
  Briefcase,
  PhoneIncoming,
  PhoneOutgoing,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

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
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

interface AssignedTelecaller {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar?: string;
  role: string;
  status: string;
  stats: {
    totalAssignedTickets: number;
    activeTickets: number;
    resolvedTickets: number;
    totalCalls: number;
    recentTickets: Array<{
      _id: string;
      ticketNumber: string;
      subject: string;
      priority: string;
      status: string;
      createdAt: string;
    }>;
    recentCalls: Array<{
      ticketNumber: string;
      subject: string;
      status: string;
      temperature: string;
      notes: string;
      calledAt: string;
    }>;
  };
}

type Timeout = ReturnType<typeof setTimeout>;

const CRMSupportChat: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [newMessageIndicator, setNewMessageIndicator] = useState(false);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const [isOnCall, setIsOnCall] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showCallControls, setShowCallControls] = useState(false);
  const [assignedTelecaller, setAssignedTelecaller] =
    useState<AssignedTelecaller | null>(null);
  const [loadingTelecaller, setLoadingTelecaller] = useState(false);
  const [showTelecallerInfo, setShowTelecallerInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<Timeout | null>(null);
  const callTimerRef = useRef<Timeout | null>(null);

  // Fetch ticket details
  const fetchTicket = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/tickets/${id}`);
      const ticketData = res.data.data;
      setTicket(ticketData);
      setLastMessageCount(ticketData.messages?.length || 0);

      // If ticket has assigned telecaller, fetch their details
      if (ticketData.assignedTo) {
        await fetchAssignedTelecaller();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load ticket");
      navigate("/crm/support");
    } finally {
      setLoading(false);
    }
  };

  // Fetch assigned telecaller details
  const fetchAssignedTelecaller = async () => {
    try {
      setLoadingTelecaller(true);
      const response = await api.get(`/tickets/crm/${id}/assigned-telecaller`);
      if (response.data.isAssigned && response.data.data) {
        setAssignedTelecaller(response.data.data);
      }
    } catch (error: any) {
      console.error("Error fetching assigned telecaller:", error);
    } finally {
      setLoadingTelecaller(false);
    }
  };

  // Fetch ticket details for polling
  const fetchTicketDetails = useCallback(
    async (silent: boolean = false) => {
      if (!id) return;

      try {
        const res = await api.get(`/tickets/${id}`);
        const ticketData = res.data.data;

        const oldCount = lastMessageCount;
        const newCount = ticketData.messages?.length || 0;

        if (newCount > oldCount) {
          setNewMessageIndicator(true);
          setTimeout(() => {
            scrollToBottom();
          }, 300);
        }

        setLastMessageCount(newCount);
        setTicket(ticketData);

        // Check if assigned telecaller changed
        if (
          ticketData.assignedTo &&
          (!assignedTelecaller ||
            assignedTelecaller._id !== ticketData.assignedTo._id)
        ) {
          await fetchAssignedTelecaller();
        }
      } catch (err: any) {
        if (!silent) {
          toast.error("Failed to load ticket details");
        }
      }
    },
    [id, lastMessageCount, assignedTelecaller],
  );

  // Scroll to bottom
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  // Start polling
  const startPolling = useCallback(() => {
    if (!id) return;

    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    setIsPolling(true);
    setNewMessageIndicator(false);
    fetchTicketDetails(false);

    pollingIntervalRef.current = setInterval(() => {
      fetchTicketDetails(true);
    }, 2000);
  }, [id, fetchTicketDetails]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsPolling(false);
    setNewMessageIndicator(false);
  }, []);

  // Send reply
  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(`/tickets/${id}/reply`, {
        content: replyContent,
      });
      setReplyContent("");
      await fetchTicketDetails(false);
      setTimeout(scrollToBottom, 100);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send reply");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close ticket
  const handleCloseTicket = async () => {
    try {
      await api.patch(`/tickets/${id}/status`, { status: "closed" });
      toast.success("Ticket closed successfully");
      stopPolling();
      await fetchTicket();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to close ticket");
    }
  };

  // Start call
  const startCall = () => {
    setIsOnCall(true);
    setShowCallControls(true);
    setCallDuration(0);

    toast.success(`Calling ${ticket?.userId?.name || "student"}...`);

    callTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  // End call
  const endCall = () => {
    setIsOnCall(false);
    setShowCallControls(false);

    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }

    const minutes = Math.floor(callDuration / 60);
    const seconds = callDuration % 60;
    toast.success(`Call ended. Duration: ${minutes}m ${seconds}s`);
  };

  // Navigate back
  const goBack = () => {
    stopPolling();
    if (isOnCall) {
      endCall();
    }
    navigate("/crm/support");
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
        callTimerRef.current = null;
      }
    };
  }, []);

  // Fetch ticket on mount
  useEffect(() => {
    fetchTicket();
    return () => {
      stopPolling();
    };
  }, [id]);

  // Start polling when ticket is loaded and not closed
  useEffect(() => {
    if (ticket && ticket.status !== "closed" && ticket.status !== "resolved") {
      startPolling();
    }
    return () => {
      stopPolling();
    };
  }, [ticket?.status]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (ticket && ticket.messages) {
      scrollToBottom();
    }
  }, [ticket?.messages?.length]);

  // Helper functions
  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      urgent: "bg-red-500",
      high: "bg-orange-500",
      medium: "bg-blue-500",
      low: "bg-gray-500",
    };
    return colors[priority] || colors.medium;
  };

  const getPriorityLabel = (priority: string) => {
    const labels: Record<string, string> = {
      urgent: "Urgent",
      high: "High",
      medium: "Medium",
      low: "Low",
    };
    return labels[priority] || priority;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: "bg-blue-500",
      in_progress: "bg-yellow-500",
      pending_user: "bg-orange-500",
      resolved: "bg-green-500",
      closed: "bg-gray-500",
    };
    return colors[status] || colors.open;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      open: "Open",
      in_progress: "In Progress",
      pending_user: "Pending Reply",
      resolved: "Resolved",
      closed: "Closed",
    };
    return labels[status] || status;
  };

  const formatTime = (date: string) => {
    const now = new Date();
    const msgDate = new Date(date);
    const diffMs = now.getTime() - msgDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return msgDate.toLocaleDateString();
  };

  const formatCallDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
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

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">
            Loading conversation...
          </p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <AlertCircle size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Ticket not found</p>
          <button
            onClick={() => navigate("/crm/support")}
            className="mt-4 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
          >
            Go back to support
          </button>
        </div>
      </div>
    );
  }

  const isClosed = ticket.status === "closed" || ticket.status === "resolved";

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-180px)]">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden h-full flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-900/50 dark:to-indigo-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 min-w-0">
              <button
                onClick={goBack}
                className="p-2 hover:bg-white/80 dark:hover:bg-gray-700 rounded-xl transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-500" />
              </button>

              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                    {getInitials(ticket.userId?.name || "Student")}
                  </div>
                  {!isClosed && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {ticket.subject}
                    </h2>
                    {isPolling && !isClosed && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium flex-shrink-0">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                        Live
                      </span>
                    )}
                    {newMessageIndicator && (
                      <span className="inline-flex items-center px-2.5 py-0.5 bg-red-500 text-white rounded-full text-xs font-medium animate-pulse flex-shrink-0">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                    <span className="font-mono text-xs">
                      #{ticket.ticketNumber}
                    </span>
                    <span>•</span>
                    <span>{getCategoryLabel(ticket.category)}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-2 h-2 rounded-full ${getPriorityColor(ticket.priority)}`}
                      ></span>
                      <span>{getPriorityLabel(ticket.priority)}</span>
                    </div>
                    <span>•</span>
                    <span className="text-xs text-gray-400">
                      Student: {ticket.userId?.name || "Unknown"}
                    </span>
                    {ticket.userId?.phone && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Phone size={12} />
                        {ticket.userId.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Call Button */}
              {!isClosed && ticket.userId?.phone && (
                <button
                  onClick={isOnCall ? endCall : startCall}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    isOnCall
                      ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                      : "bg-green-500 hover:bg-green-600 text-white"
                  }`}
                >
                  {isOnCall ? (
                    <>
                      <PhoneOff size={16} />
                      {formatCallDuration(callDuration)}
                    </>
                  ) : (
                    <>
                      <Phone size={16} />
                      Call
                    </>
                  )}
                </button>
              )}

              <div
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                  isClosed
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                    : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isClosed ? "bg-gray-400" : "bg-green-500 animate-pulse"}`}
                ></span>
                {getStatusLabel(ticket.status)}
              </div>
              {!isClosed && (
                <button
                  onClick={handleCloseTicket}
                  className="px-3 py-1.5 text-sm bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                >
                  Close
                </button>
              )}
            </div>
          </div>

          {/* Assigned Telecaller Info */}
          {assignedTelecaller && (
            <div className="mt-3 flex items-center gap-3 p-2 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-gray-200/50 dark:border-gray-700/50">
              <button
                onClick={() => setShowTelecallerInfo(!showTelecallerInfo)}
                className="flex items-center gap-3 flex-1 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg p-1 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center text-white font-semibold text-xs">
                  {getInitials(
                    `${assignedTelecaller.firstName} ${assignedTelecaller.lastName}`,
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {assignedTelecaller.firstName}{" "}
                      {assignedTelecaller.lastName}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                      {assignedTelecaller.role}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Briefcase size={12} />
                      {assignedTelecaller.stats.activeTickets} active
                    </span>
                    <span className="flex items-center gap-1">
                      <PhoneIncoming size={12} />
                      {assignedTelecaller.stats.totalCalls} calls
                    </span>
                    {assignedTelecaller.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={12} />
                        {assignedTelecaller.phone}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs text-gray-400">
                  {showTelecallerInfo ? "Hide" : "View"} details
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Telecaller Details Dropdown */}
        {showTelecallerInfo && assignedTelecaller && (
          <div className="flex-shrink-0 px-6 py-3 bg-gray-50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Stats Cards */}
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Total Assigned
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  {assignedTelecaller.stats.totalAssignedTickets}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Active Tickets
                </div>
                <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                  {assignedTelecaller.stats.activeTickets}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Total Calls
                </div>
                <div className="text-xl font-bold text-green-600 dark:text-green-400">
                  {assignedTelecaller.stats.totalCalls}
                </div>
              </div>

              {/* Recent Tickets */}
              {assignedTelecaller.stats.recentTickets.length > 0 && (
                <div className="md:col-span-2 lg:col-span-3">
                  <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                    Recent Tickets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {assignedTelecaller.stats.recentTickets.map((ticket) => (
                      <div
                        key={ticket._id}
                        className="bg-white dark:bg-gray-800 rounded-lg px-3 py-1.5 border border-gray-200 dark:border-gray-700 text-sm"
                      >
                        <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
                          #{ticket.ticketNumber}
                        </span>
                        <span className="mx-2 text-gray-300 dark:text-gray-600">
                          |
                        </span>
                        <span className="text-gray-700 dark:text-gray-300">
                          {ticket.subject}
                        </span>
                        <span
                          className={`ml-2 inline-block w-2 h-2 rounded-full ${
                            ticket.status === "open"
                              ? "bg-blue-500"
                              : ticket.status === "in_progress"
                                ? "bg-yellow-500"
                                : ticket.status === "pending_user"
                                  ? "bg-orange-500"
                                  : ticket.status === "resolved"
                                    ? "bg-green-500"
                                    : "bg-gray-500"
                          }`}
                        ></span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Calls */}
              {assignedTelecaller.stats.recentCalls.length > 0 && (
                <div className="md:col-span-2 lg:col-span-3">
                  <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                    Recent Calls
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {assignedTelecaller.stats.recentCalls
                      .slice(0, 5)
                      .map((call, index) => (
                        <div
                          key={index}
                          className="bg-white dark:bg-gray-800 rounded-lg px-3 py-1.5 border border-gray-200 dark:border-gray-700 text-sm"
                        >
                          <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
                            #{call.ticketNumber}
                          </span>
                          <span className="mx-2 text-gray-300 dark:text-gray-600">
                            |
                          </span>
                          <span className="text-gray-700 dark:text-gray-300">
                            {call.subject}
                          </span>
                          <span
                            className={`ml-2 text-xs ${
                              call.status === "converted"
                                ? "text-green-600"
                                : call.status === "interested"
                                  ? "text-blue-600"
                                  : call.status === "not_interested"
                                    ? "text-red-600"
                                    : "text-gray-500"
                            }`}
                          >
                            {call.status?.replace("_", " ") || "Unknown"}
                          </span>
                          {call.temperature && (
                            <span
                              className={`ml-1 text-xs ${
                                call.temperature === "hot"
                                  ? "text-red-500"
                                  : call.temperature === "warm"
                                    ? "text-orange-500"
                                    : "text-blue-500"
                              }`}
                            >
                              🔥 {call.temperature}
                            </span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-gray-900/20">
          {/* Messages */}
          {ticket.messages && ticket.messages.length > 0 ? (
            <>
              {ticket.messages.map((msg, idx) => {
                const isStaff = msg.isStaff;
                const isLast = idx === ticket.messages.length - 1;
                const showDate =
                  idx === 0 ||
                  new Date(msg.createdAt).toDateString() !==
                    new Date(ticket.messages[idx - 1].createdAt).toDateString();

                const senderName = isStaff
                  ? "Support Team"
                  : msg.userId?.name || "Student";

                const avatarLetter = isStaff
                  ? "S"
                  : senderName.charAt(0).toUpperCase();

                const avatarColor = isStaff
                  ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                  : "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400";

                return (
                  <div key={idx}>
                    {showDate && (
                      <div className="flex justify-center my-4">
                        <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                          {new Date(msg.createdAt).toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                    <div
                      className={`flex ${isStaff ? "justify-end" : "justify-start"} ${isLast ? "animate-fadeIn" : ""}`}
                    >
                      <div
                        className={`max-w-[75%] ${isStaff ? "pr-12" : "pl-12"}`}
                      >
                        <div
                          className={`flex items-center gap-2 mb-1 ${isStaff ? "ml-1" : "justify-end mr-1"}`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full ${avatarColor} flex items-center justify-center text-xs font-semibold`}
                          >
                            {avatarLetter}
                          </div>
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            {senderName}
                          </span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {formatTime(msg.createdAt)}
                          </span>
                        </div>

                        <div
                          className={`rounded-2xl p-3.5 shadow-sm ${
                            isStaff
                              ? "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                              : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                          }`}
                        >
                          <p
                            className={`text-sm whitespace-pre-wrap leading-relaxed ${
                              isStaff
                                ? "text-gray-700 dark:text-gray-300"
                                : "text-white"
                            }`}
                          >
                            {msg.content}
                          </p>
                        </div>

                        {!isStaff && (
                          <div className="flex items-center justify-end gap-1 mt-1 mr-1">
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {formatTime(msg.createdAt)}
                            </span>
                            <CheckCheck size={14} className="text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                <MessageCircle size={32} className="text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                No messages yet. Start the conversation!
              </p>
            </div>
          )}
        </div>

        {/* Reply Form */}
        {!isClosed ? (
          <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <form onSubmit={handleReply} className="flex gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Type your message..."
                  className="w-full input-field rounded-xl resize-none pr-12 pl-4 py-3"
                  rows={2}
                  disabled={isSubmitting}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleReply(e);
                    }
                  }}
                />
                <div className="absolute right-2 bottom-2 flex items-center gap-1">
                  <button
                    type="submit"
                    disabled={isSubmitting || !replyContent.trim()}
                    className="p-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>
              </div>
            </form>
            <div className="flex justify-between items-center mt-2.5 px-1">
              <p className="text-xs text-gray-400">
                Press{" "}
                <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
                  Enter
                </kbd>{" "}
                to send
              </p>
              {isPolling && (
                <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Connected
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 text-center">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle size={18} className="text-green-500" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This ticket is{" "}
                <span className="font-medium">{ticket.status}</span>
                {ticket.resolvedAt && (
                  <>
                    {" "}
                    • Resolved on{" "}
                    {new Date(ticket.resolvedAt).toLocaleDateString()}
                  </>
                )}
                {ticket.closedAt && (
                  <>
                    {" "}
                    • Closed on {new Date(ticket.closedAt).toLocaleDateString()}
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        
        .overflow-y-auto::-webkit-scrollbar {
          width: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: transparent;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 20px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .dark .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #475569;
        }
        .dark .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }

        kbd {
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 4px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          font-family: monospace;
        }
        .dark kbd {
          background: #1e293b;
          border-color: #334155;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default CRMSupportChat;
