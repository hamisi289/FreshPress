'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Users,
  Settings,
  LogOut,
  Truck,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  UserPlus,
  Eye,
  Edit,
  BarChart3,
  MessageCircle,
  WashingMachine,
  Star,
  Search,
  Plus,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  is_admin: boolean;
  role?: string;
}

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'picked_up' | 'washing' | 'delivered' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'failed';
  user_name?: string;
  user_phone?: string;
  items_count?: number;
}

interface DashboardStats {
  total_orders: number;
  pending_orders: number;
  processing_orders: number;
  completed_orders: number;
  total_revenue: number;
  today_revenue: number;
  active_customers: number;
  new_customers_today: number;
  average_rating: number;
  total_reviews: number;
}

interface ApiResponse {
  data: {
    items: Order[];
    meta: {
      total_items: number;
      total_pages: number;
      current_page: number;
      limit: number;
    };
  };
  message: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/auth/login?returnUrl=/admin/dashboard');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      if (!parsedUser.is_admin && parsedUser.role !== 'admin') {
        router.push('/client/dashboard');
        return;
      }
      setUser(parsedUser);
      setIsLoading(false);
    } catch (e) {
      router.push('/auth/login');
    }
  }, [router]);

  useEffect(() => {
    if (!user || isLoading) return;

    const fetchDashboardData = async () => {
      setLoadingData(true);
      setError('');
      
      const token = localStorage.getItem('token');
      
      try {
        const statsRes = await fetch(`${API_URL}/admin/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.data);
        }

        const ordersRes = await fetch(`${API_URL}/admin/orders?limit=10`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (ordersRes.ok) {
          const ordersData: ApiResponse = await ordersRes.json();
          setRecentOrders(ordersData.data?.items || []);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoadingData(false);
      }
    };
    
    fetchDashboardData();
  }, [user, isLoading, API_URL]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const getStatusColor = (status: Order['status']) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      washing: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: Order['status']) => {
    const texts = {
      pending: 'Pending',
      processing: 'Processing',
      picked_up: 'Picked Up',
      washing: 'Washing',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    return texts[status] || status;
  };

  const getStatusIcon = (status: Order['status']) => {
    const icons = {
      pending: Clock,
      processing: RefreshCw,
      picked_up: Truck,
      washing: WashingMachine,
      delivered: CheckCircle,
      cancelled: XCircle,
    };
    return icons[status] || Clock;
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { id: 'orders', label: 'Orders', icon: Package, href: '/admin/orders' },
    { id: 'clients', label: 'Clients', icon: Users, href: '/admin/clients' },
    { id: 'services', label: 'Services', icon: WashingMachine, href: '/admin/services' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/admin/analytics' },
    { id: 'messages', label: 'Messages', icon: MessageCircle, href: '/admin/messages' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/admin/settings' },
  ];

  const filteredOrders = Array.isArray(recentOrders) ? recentOrders.filter(order => {
    const matchesSearch = order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          order.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          order.user_phone?.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  }) : [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Top Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 rounded hover:bg-gray-100 transition"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              
              <Link href="/admin/dashboard" className="flex items-center gap-2">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-1.5">
                  <WashingMachine size={18} className="text-white" />
                </div>
                <span className="font-semibold text-gray-900">FreshPress</span>
                <span className="hidden sm:inline text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Admin</span>
              </Link>
            </div>

            <div className="hidden lg:flex items-center gap-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === 'dashboard';
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition ${
                      isActive
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 bg-gray-50 rounded-lg">
                <div className="w-6 h-6 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <span className="text-sm text-gray-700 hidden md:inline">{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200/50 bg-white/95 backdrop-blur-sm">
            <div className="px-4 py-2 space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === 'dashboard';
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                      isActive
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500">Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition">
              <RefreshCw size={18} className="text-gray-500" />
            </button>
            <Link
              href="/order"
              className="px-3.5 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition flex items-center gap-1.5"
            >
              <Plus size={16} />
              New Order
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {loadingData ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-sm text-gray-500">Loading...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="dashboard-card">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Package size={18} className="text-blue-600" />
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats?.total_orders || 0}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Total Orders</p>
              </div>

              <div className="dashboard-card">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                    <Clock size={18} className="text-yellow-600" />
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats?.pending_orders || 0}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Pending</p>
              </div>

              <div className="dashboard-card">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                    <DollarSign size={18} className="text-green-600" />
                  </div>
                  <span className="text-xl font-bold text-gray-900">KES {stats?.total_revenue?.toLocaleString() || 0}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Revenue</p>
              </div>

              <div className="dashboard-card">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                    <Users size={18} className="text-purple-600" />
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats?.active_customers || 0}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Active Customers</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="dashboard-card-static">
                <div>
                  <p className="text-xs text-gray-500">Today</p>
                  <p className="text-base font-semibold text-gray-900">KES {stats?.today_revenue?.toLocaleString() || 0}</p>
                </div>
                <DollarSign size={18} className="text-green-600" />
              </div>
              <div className="dashboard-card-static">
                <div>
                  <p className="text-xs text-gray-500">Processing</p>
                  <p className="text-base font-semibold text-gray-900">{stats?.processing_orders || 0}</p>
                </div>
                <RefreshCw size={18} className="text-blue-600" />
              </div>
              <div className="dashboard-card-static">
                <div>
                  <p className="text-xs text-gray-500">Completed</p>
                  <p className="text-base font-semibold text-gray-900">{stats?.completed_orders || 0}</p>
                </div>
                <CheckCircle size={18} className="text-green-600" />
              </div>
              <div className="dashboard-card-static">
                <div>
                  <p className="text-xs text-gray-500">Rating</p>
                  <p className="text-base font-semibold text-gray-900">{stats?.average_rating || 0}★</p>
                </div>
                <Star size={18} className="text-yellow-400" />
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-200/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
                  <p className="text-xs text-gray-500">Manage customer orders</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-2.5 py-1.5 border border-gray-200 rounded-lg text-sm w-36 focus:ring-1 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="all">All</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="picked_up">Picked Up</option>
                    <option value="washing">Washing</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <Link
                    href="/admin/orders"
                    className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg text-sm hover:bg-gray-100 transition flex items-center gap-1.5"
                  >
                    <Eye size={14} />
                    View All
                  </Link>
                </div>
              </div>
              
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <Package size={32} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No orders found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50/50">
                      <tr>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Order</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Customer</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Date</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Items</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Status</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100/50">
                      {filteredOrders.map((order) => {
                        const StatusIcon = getStatusIcon(order.status);
                        return (
                          <tr key={order.id} className="hover:bg-gray-50/50 transition">
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs font-medium text-gray-900">{order.order_number}</span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm text-gray-900">{order.user_name || 'Guest'}</p>
                              <p className="text-xs text-gray-500">{order.user_phone || '-'}</p>
                            </td>
                            <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                              {new Date(order.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{order.items_count || '-'}</td>
                            <td className="px-4 py-3 font-semibold text-gray-900">KES {order.total_amount}</td>
                            <td className="px-4 py-3 hidden lg:table-cell">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                <StatusIcon size={12} />
                                {getStatusText(order.status)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                <Link 
                                  href={`/admin/orders/${order.id}`} 
                                  className="p-1 rounded text-gray-400 hover:text-green-600 transition"
                                >
                                  <Eye size={15} />
                                </Link>
                                <Link 
                                  href={`/admin/orders/${order.id}/edit`} 
                                  className="p-1 rounded text-gray-400 hover:text-blue-600 transition"
                                >
                                  <Edit size={15} />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}