'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  UserPlus,
  Search,
  Eye,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  Package,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit,
} from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  total_orders: number;
  total_spent: number;
  joined_at: string;
  status: 'active' | 'inactive';
}

interface ApiResponse {
  data: {
    items: Client[];
    meta: {
      total_items: number;
      total_pages: number;
      current_page: number;
      limit: number;
    };
  };
  message: string;
}

export default function AdminClientsPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login?returnUrl=/admin/clients');
      return;
    }
    fetchClients();
  }, [currentPage]);

  const fetchClients = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      let url = `${API_URL}/admin/clients?page=${currentPage}&limit=10`;
      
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
        router.push('/auth/login?returnUrl=/admin/clients');
        return;
      }
      
      if (response.ok) {
        const result: ApiResponse = await response.json();
        const items = result.data?.items || [];
        const metaData = result.data?.meta || { total_pages: 1, total_items: 0 };
        
        setClients(items);
        setTotalPages(metaData.total_pages || 1);
        setTotalItems(metaData.total_items || 0);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch clients');
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 0) {
        fetchClients();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      fetchClients();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading clients...</p>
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
            <h1 className="text-xl font-semibold text-gray-900">Clients</h1>
            <p className="text-sm text-gray-500">Manage your customers</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchClients}
              className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center gap-1.5"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            <Link
              href="/admin/clients/add"
              className="px-3.5 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition flex items-center gap-1.5"
            >
              <UserPlus size={15} />
              Add Client
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-4 mb-6 hover:shadow-lg transition">
          <div className="flex gap-3">
            <div className="flex-1">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search clients by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>
            </div>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                  fetchClients();
                }}
                className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Clients Table */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden hover:shadow-lg transition">
          {clients.length === 0 ? (
            <div className="p-8 text-center">
              <Users size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                {searchTerm ? 'No clients match your search' : 'No clients found'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50/50">
                    <tr>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Client</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Email</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Phone</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Joined</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Orders</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Spent</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/50">
                    {clients.map((client) => (
                      <tr key={client.id} className="hover:bg-gray-50/50 transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center text-green-600 font-semibold text-xs">
                              {client.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <span className="font-medium text-gray-900">{client.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                          <div className="flex items-center gap-1.5">
                            <Mail size={13} className="text-gray-400" />
                            <span>{client.email}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                          <div className="flex items-center gap-1.5">
                            <Phone size={13} className="text-gray-400" />
                            <span>{client.phone}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                          {client.joined_at ? new Date(client.joined_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-medium text-gray-900">
                          {client.total_orders || 0}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-medium text-gray-900">
                          KES {client.total_spent?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                            client.status === 'active' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-500'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              client.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                            }`}></span>
                            {client.status || 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <Link 
                              href={`/admin/clients/${client.id}`} 
                              className="p-1 rounded text-gray-400 hover:text-green-600 transition"
                              title="View client"
                            >
                              <Eye size={15} />
                            </Link>
                            <Link 
                              href={`/admin/clients/${client.id}/edit`} 
                              className="p-1 rounded text-gray-400 hover:text-blue-600 transition"
                              title="Edit client"
                            >
                              <Edit size={15} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-200/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-gray-500">
                    Showing {clients.length} of {totalItems} clients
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
    </div>
  );
}