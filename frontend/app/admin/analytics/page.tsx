'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Users,
  Star,
  Calendar,
  Download,
  RefreshCw,
  AlertCircle,
  ChevronDown,
  Filter,
  Eye,
  Clock,
  ShoppingBag,
  UserPlus,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  LineChart,
  Activity,
  Target,
  Award,
  Zap,
} from 'lucide-react';

interface AnalyticsData {
  revenue: {
    total: number;
    today: number;
    this_week: number;
    this_month: number;
    growth: number;
    daily: { date: string; amount: number }[];
    weekly: { week: string; amount: number }[];
    monthly: { month: string; amount: number }[];
  };
  orders: {
    total: number;
    today: number;
    pending: number;
    processing: number;
    completed: number;
    cancelled: number;
    growth: number;
    daily: { date: string; count: number }[];
    by_status: { status: string; count: number }[];
    average_value: number;
  };
  customers: {
    total: number;
    new_today: number;
    new_this_week: number;
    new_this_month: number;
    active: number;
    growth: number;
    daily: { date: string; count: number }[];
    repeat_rate: number;
  };
  services: {
    most_popular: { name: string; count: number; revenue: number }[];
    revenue_breakdown: { name: string; amount: number }[];
  };
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [timeRange, setTimeRange] = useState('30days');
  const [chartType, setChartType] = useState('revenue');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login?returnUrl=/admin/analytics');
      return;
    }
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/analytics?range=${timeRange}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        router.push('/auth/login?returnUrl=/admin/analytics');
        return;
      }
      
      if (response.ok) {
        const result = await response.json();
        setData(result.data);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch analytics');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `KES ${amount.toLocaleString()}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-KE', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  // If no data, show mock data for demo
  const analyticsData = data || {
    revenue: {
      total: 245000,
      today: 8500,
      this_week: 45000,
      this_month: 185000,
      growth: 12.5,
      daily: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toISOString(),
        amount: Math.floor(Math.random() * 10000) + 2000,
      })),
      weekly: [
        { week: 'Week 1', amount: 35000 },
        { week: 'Week 2', amount: 42000 },
        { week: 'Week 3', amount: 48000 },
        { week: 'Week 4', amount: 60000 },
      ],
      monthly: [
        { month: 'Jan', amount: 120000 },
        { month: 'Feb', amount: 135000 },
        { month: 'Mar', amount: 160000 },
        { month: 'Apr', amount: 185000 },
        { month: 'May', amount: 210000 },
        { month: 'Jun', amount: 245000 },
      ],
    },
    orders: {
      total: 1245,
      today: 18,
      pending: 45,
      processing: 67,
      completed: 1100,
      cancelled: 33,
      growth: 8.3,
      daily: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toISOString(),
        count: Math.floor(Math.random() * 20) + 5,
      })),
      by_status: [
        { status: 'Pending', count: 45 },
        { status: 'Processing', count: 67 },
        { status: 'Completed', count: 1100 },
        { status: 'Cancelled', count: 33 },
      ],
      average_value: 1967,
    },
    customers: {
      total: 456,
      new_today: 8,
      new_this_week: 45,
      new_this_month: 120,
      active: 320,
      growth: 15.2,
      daily: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toISOString(),
        count: Math.floor(Math.random() * 8) + 1,
      })),
      repeat_rate: 68,
    },
    services: {
      most_popular: [
        { name: 'Wash & Fold', count: 520, revenue: 26000 },
        { name: 'Ironing', count: 380, revenue: 11400 },
        { name: 'Dry Cleaning', count: 210, revenue: 8400 },
        { name: 'Special Items', count: 135, revenue: 6750 },
      ],
      revenue_breakdown: [
        { name: 'Wash & Fold', amount: 26000 },
        { name: 'Ironing', amount: 11400 },
        { name: 'Dry Cleaning', amount: 8400 },
        { name: 'Special Items', amount: 6750 },
      ],
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-sm text-gray-500">Track your business performance and growth</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="12months">Last 12 Months</option>
            </select>
            <button 
              onClick={fetchAnalytics}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(analyticsData.revenue.total)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-sm font-medium">{analyticsData.revenue.growth}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-900">{analyticsData.orders.total}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-sm font-medium">{analyticsData.orders.growth}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Customers</p>
                  <p className="text-2xl font-bold text-gray-900">{analyticsData.customers.total}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-sm font-medium">{analyticsData.customers.growth}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avg. Order Value</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(analyticsData.orders.average_value)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">+5%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">Today's Revenue</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(analyticsData.revenue.today)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">Today's Orders</p>
            <p className="text-lg font-bold text-gray-900">{analyticsData.orders.today}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">New Customers Today</p>
            <p className="text-lg font-bold text-gray-900">{analyticsData.customers.new_today}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">Repeat Rate</p>
            <p className="text-lg font-bold text-gray-900">{analyticsData.customers.repeat_rate}%</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">Revenue Trend</h3>
                <p className="text-sm text-gray-500">Daily revenue over time</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition">
                  <LineChart className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="h-64">
              <div className="w-full h-full flex items-end gap-1">
                {analyticsData.revenue.daily.map((day, index) => {
                  const max = Math.max(...analyticsData.revenue.daily.map(d => d.amount));
                  const height = (day.amount / max) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-gradient-to-t from-green-500 to-emerald-400 rounded-t transition-all duration-300 hover:opacity-80"
                        style={{ height: `${height}%`, minHeight: '4px' }}
                      />
                      <span className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-top-left">
                        {formatDate(day.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">Order Status</h3>
                <p className="text-sm text-gray-500">Distribution by status</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition">
                  <PieChart className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {analyticsData.orders.by_status.map((item) => {
                const total = analyticsData.orders.total;
                const percentage = (item.count / total) * 100;
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{item.status}</span>
                      <span className="font-medium text-gray-900">{item.count} ({percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1">
                      <div 
                        className={`h-full rounded-full ${getStatusColor(item.status).replace('bg-', 'bg-').replace(' text-', '')}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* More Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Customer Growth */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">Customer Growth</h3>
                <p className="text-sm text-gray-500">New customers over time</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition">
                  <Users className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="h-48">
              <div className="w-full h-full flex items-end gap-1">
                {analyticsData.customers.daily.map((day, index) => {
                  const max = Math.max(...analyticsData.customers.daily.map(d => d.count));
                  const height = (day.count / max) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-gradient-to-t from-purple-500 to-purple-400 rounded-t transition-all duration-300 hover:opacity-80"
                        style={{ height: `${height}%`, minHeight: '4px' }}
                      />
                      <span className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-top-left">
                        {formatDate(day.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Service Popularity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">Popular Services</h3>
                <p className="text-sm text-gray-500">Most requested services</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition">
                  <BarChart3 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {analyticsData.services.most_popular.map((service) => (
                <div key={service.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{service.name}</span>
                    <span className="font-medium text-gray-900">{service.count} orders</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                      style={{ width: `${(service.count / analyticsData.services.most_popular[0].count) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly/Monthly Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Revenue */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Weekly Revenue</h3>
            <div className="space-y-3">
              {analyticsData.revenue.weekly.map((week) => (
                <div key={week.week} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{week.week}</span>
                  <div className="flex items-center gap-3 flex-1 ml-4">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                        style={{ width: `${(week.amount / Math.max(...analyticsData.revenue.weekly.map(w => w.amount))) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">{formatCurrency(week.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
            <div className="space-y-3">
              {analyticsData.revenue.monthly.map((month) => (
                <div key={month.month} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{month.month}</span>
                  <div className="flex items-center gap-3 flex-1 ml-4">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
                        style={{ width: `${(month.amount / Math.max(...analyticsData.revenue.monthly.map(m => m.amount))) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">{formatCurrency(month.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Key Insights */}
        <div className="mt-8 bg-gradient-to-r from-green-600 to-emerald-700 rounded-xl p-6 text-white">
          <h3 className="text-lg font-bold mb-3">Key Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-green-100 text-sm">Revenue Growth</p>
              <p className="text-2xl font-bold">+{analyticsData.revenue.growth}%</p>
              <p className="text-green-100 text-sm">Compared to previous period</p>
            </div>
            <div>
              <p className="text-green-100 text-sm">Order Volume</p>
              <p className="text-2xl font-bold">{analyticsData.orders.total}</p>
              <p className="text-green-100 text-sm">Total orders processed</p>
            </div>
            <div>
              <p className="text-green-100 text-sm">Customer Retention</p>
              <p className="text-2xl font-bold">{analyticsData.customers.repeat_rate}%</p>
              <p className="text-green-100 text-sm">Repeat customer rate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}