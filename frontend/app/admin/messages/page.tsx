'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MessageCircle,
  X,
  Mail,
  Phone,
  Search,
  Eye,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Calendar,
  Reply,
  Archive,
  ChevronLeft,
  ChevronRight,
  Send,
} from 'lucide-react';

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
  replied_at?: string;
  reply?: string;
}

interface ApiResponse {
  data: {
    items: Message[];
    meta: {
      total_items: number;
      total_pages: number;
      current_page: number;
      limit: number;
    };
  };
  message: string;
}

export default function AdminMessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [replying, setReplying] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login?returnUrl=/admin/messages');
      return;
    }
    fetchMessages();
  }, [currentPage, statusFilter]);

  const fetchMessages = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      let url = `${API_URL}/admin/messages?page=${currentPage}&limit=10`;
      
      if (statusFilter !== 'all') {
        url += `&status=${statusFilter}`;
      }
      
      if (searchTerm) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
      }
      
      const response = await fetch(url, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        router.push('/auth/login?returnUrl=/admin/messages');
        return;
      }
      
      if (response.ok) {
        const result: ApiResponse = await response.json();
        setMessages(result.data?.items || []);
        setTotalPages(result.data?.meta?.total_pages || 1);
        setTotalItems(result.data?.meta?.total_items || 0);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch messages');
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 0) {
        fetchMessages();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/messages/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        fetchMessages();
        if (selectedMessage?.id === id) {
          setSelectedMessage({ ...selectedMessage, status: 'read' });
        }
      }
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedMessage) return;

    setReplying(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/messages/${selectedMessage.id}/reply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reply: replyText }),
      });

      if (response.ok) {
        setShowReplyModal(false);
        setReplyText('');
        fetchMessages();
        if (selectedMessage) {
          setSelectedMessage({ ...selectedMessage, status: 'replied', reply: replyText });
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to send reply');
      }
    } catch (error) {
      console.error('Error sending reply:', error);
      setError('Network error. Please try again.');
    } finally {
      setReplying(false);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/messages/${id}/archive`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        fetchMessages();
        if (selectedMessage?.id === id) {
          setSelectedMessage(null);
        }
      }
    } catch (error) {
      console.error('Error archiving message:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      new: 'bg-red-100 text-red-700',
      read: 'bg-blue-100 text-blue-700',
      replied: 'bg-green-100 text-green-700',
      archived: 'bg-gray-100 text-gray-500',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-500';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      new: AlertCircle,
      read: Eye,
      replied: CheckCircle,
      archived: Archive,
    };
    return icons[status as keyof typeof icons] || Clock;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
            <p className="text-sm text-gray-500">View and manage customer messages</p>
          </div>
          <button 
            onClick={fetchMessages}
            className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center gap-1.5 w-fit"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-4 mb-6 hover:shadow-lg transition">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[180px]">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
            {(searchTerm || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setCurrentPage(1);
                  fetchMessages();
                }}
                className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Messages Table */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden hover:shadow-lg transition">
          {messages.length === 0 ? (
            <div className="p-8 text-center">
              <MessageCircle size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                {searchTerm || statusFilter !== 'all' 
                  ? 'No messages match your filters' 
                  : 'No messages found'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50/50">
                    <tr>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">From</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Subject</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Message</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Date</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/50">
                    {messages.map((message) => {
                      const StatusIcon = getStatusIcon(message.status);
                      return (
                        <tr 
                          key={message.id} 
                          className={`hover:bg-gray-50/50 transition ${message.status === 'new' ? 'bg-green-50/30' : ''}`}
                        >
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900 text-sm">{message.name}</p>
                              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Mail size={12} />
                                <span>{message.email}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 sm:hidden">
                                <Phone size={12} />
                                <span>{message.phone}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-700 hidden sm:table-cell">
                            <p className="truncate max-w-[150px]">{message.subject}</p>
                          </td>
                          <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                            <p className="truncate max-w-[200px]">{message.message}</p>
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                            {new Date(message.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                              <StatusIcon size={12} />
                              {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedMessage(message);
                                  setShowReplyModal(true);
                                  if (message.status === 'new') {
                                    handleMarkAsRead(message.id);
                                  }
                                }}
                                className="px-2.5 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition flex items-center gap-1"
                              >
                                <Reply size={12} />
                                Reply
                              </button>
                              <button
                                onClick={() => handleArchive(message.id)}
                                className="p-1 rounded text-gray-400 hover:text-gray-600 transition"
                                title="Archive"
                              >
                                <Archive size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-200/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-gray-500">
                    Showing {messages.length} of {totalItems} messages
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition flex items-center gap-1"
                    >
                      <ChevronLeft size={14} />
                      Prev
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-600">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition flex items-center gap-1"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Reply Modal */}
      {showReplyModal && selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Reply to Message</h2>
                <p className="text-xs text-gray-500">From: {selectedMessage.name}</p>
              </div>
              <button
                onClick={() => {
                  setShowReplyModal(false);
                  setReplyText('');
                  setError('');
                }}
                className="p-1.5 hover:bg-gray-100 rounded transition"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-medium text-gray-700">Original:</p>
                <p className="text-sm text-gray-600 mt-1">{selectedMessage.message}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
                  <span className="flex items-center gap-1">
                    <Mail size={12} />
                    {selectedMessage.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone size={12} />
                    {selectedMessage.phone}
                  </span>
                </div>
              </div>

              <form onSubmit={handleReply}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Reply *
                  </label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    required
                    rows={4}
                    placeholder="Type your reply here..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none resize-none"
                  />
                </div>

                {error && (
                  <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
                    <AlertCircle size={16} className="text-red-600 flex-shrink-0" />
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <div className="mt-4 flex gap-3">
                  <button
                    type="submit"
                    disabled={replying}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {replying ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Send Reply
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReplyModal(false);
                      setReplyText('');
                      setError('');
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}