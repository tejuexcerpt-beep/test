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
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  ArrowLeft,
  Check,
  CheckCheck,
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
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
}

type Timeout = ReturnType<typeof setTimeout>;

const StudentSupportChat: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [newMessageIndicator, setNewMessageIndicator] = useState(false);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const [isOnline, setIsOnline] = useState(true);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<Timeout | null>(null);

  // Fetch ticket details
  const fetchTicket = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/tickets/${id}`);
      const ticketData = res.data.data;
      setTicket(ticketData);
      setLastMessageCount(ticketData.messages?.length || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load ticket");
      navigate("/student/support");
    } finally {
      setLoading(false);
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

        // If new messages arrived
        if (newCount > oldCount) {
          setNewMessageIndicator(true);
          // Auto-scroll to bottom
          setTimeout(() => {
            scrollToBottom();
          }, 300);

          // Play notification sound or vibe
          if (!silent) {
            // You can add a notification sound here
          }
        }

        setLastMessageCount(newCount);
        setTicket(ticketData);
      } catch (err: any) {
        if (!silent) {
          toast.error("Failed to load ticket details");
        }
      }
    },
    [id, lastMessageCount],
  );

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  // Start polling for new messages
  const startPolling = useCallback(() => {
    if (!id) return;

    // Clear any existing interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    setIsPolling(true);
    setNewMessageIndicator(false);

    // Fetch initial details
    fetchTicketDetails(false);

    // Start polling every 5 seconds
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
      // Immediately fetch to show new message
      await fetchTicketDetails(false);
      // Scroll to bottom after sending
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

  // Navigate back
  const goBack = () => {
    stopPolling();
    navigate("/student/support");
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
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

  // Simulate typing indicator
  useEffect(() => {
    if (isPolling && newMessageIndicator) {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
      }, 2000);
    }
  }, [newMessageIndicator]);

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

  const formatTimeFull = (date: string) => {
    return new Date(date).toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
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

  // Get initials for avatar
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
            onClick={() => navigate("/student/support")}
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
    <div className="max-w-5xl mx-auto h-[calc(100vh-120px)]">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden h-full flex flex-col">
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
                    {getInitials(ticket.userId?.name || "User")}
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
                  <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-mono text-xs">
                      #{ticket.ticketNumber}
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:inline">
                      {getCategoryLabel(ticket.category)}
                    </span>
                    <span className="hidden md:inline">•</span>
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-2 h-2 rounded-full ${getPriorityColor(ticket.priority)}`}
                      ></span>
                      <span>{getPriorityLabel(ticket.priority)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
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
                  Close Ticket
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-gray-900/20">
          {/* Description Banner */}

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
                      className={`flex ${isStaff ? "justify-start" : "justify-end"} ${isLast ? "animate-fadeIn" : ""}`}
                    >
                      <div
                        className={`max-w-[75%] ${isStaff ? "pr-12" : "pl-12"}`}
                      >
                        {isStaff && (
                          <div className="flex items-center gap-2 mb-1 ml-1">
                            <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-semibold">
                              S
                            </div>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                              Support Team
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {formatTime(msg.createdAt)}
                            </span>
                          </div>
                        )}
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

              {/* Typing Indicator */}
              {typing && !isClosed && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      ></span>
                      <span
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      ></span>
                      <span
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      ></span>
                    </div>
                  </div>
                </div>
              )}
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
                <div className="absolute right-4 bottom-6 flex items-center gap-1">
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
                to send,{" "}
                <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
                  Shift+Enter
                </kbd>{" "}
                for new line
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
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        .animate-bounce {
          animation: bounce 1s infinite;
        }
        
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

export default StudentSupportChat;
