'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  Truck,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  Eye,
  Edit,
  RefreshCw,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  X,
} from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  status: string;
  payment_status: string;
  user_name?: string;
  user_phone?: string;
  address?: any;
  items?: any[];
  pickup?: any;
  delivery_date?: string;
  special_instructions?: string;
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const orderId = params.id;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login?returnUrl=/admin/orders');
      return;
    }
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.status === 401) {
        router.push('/auth/login?returnUrl=/admin/orders');
        return;
      }

      if (response.ok) {
        const result = await response.json();
        setOrder(result.data || result);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch order');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      washing: 'bg-indigo-100 text-indigo-800',
      ironing: 'bg-pink-100 text-pink-800',
      quality_check: 'bg-cyan-100 text-cyan-800',
      ready: 'bg-teal-100 text-teal-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Order not found</p>
          <Link href="/admin/orders" className="text-green-600 font-medium mt-3 inline-block">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/admin/orders"
            className="p-2 hover:bg-gray-200 rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order {order.order_number}</h1>
            <p className="text-sm text-gray-500">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Customer</h3>
            </div>
            <p className="font-medium text-gray-900">{order.user_name || 'Guest'}</p>
            <p className="text-sm text-gray-500">{order.user_phone || '-'}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Address</h3>
            </div>
            <p className="text-sm text-gray-700">
              {order.address?.street || 'No address provided'}
            </p>
            <p className="text-sm text-gray-500">{order.address?.city || ''}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Schedule</h3>
            </div>
            <p className="text-sm text-gray-700">
              Pickup: {order.pickup?.date || '-'} at {order.pickup?.time || '-'}
            </p>
            <p className="text-sm text-gray-500">
              Delivery: {order.delivery_date || '-'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Order Status</h3>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
              {order.status.replace('_', ' ').toUpperCase()}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPaymentColor(order.payment_status)}`}>
              Payment: {order.payment_status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Items</h3>
          {order.items && order.items.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 flex justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{item.service_name || item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-900">KES {item.price}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No item details available</p>
          )}
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="font-bold text-green-600 text-lg">KES {order.total_amount}</span>
          </div>
        </div>

        {order.special_instructions && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Special Instructions</h3>
            <p className="text-sm text-gray-600">{order.special_instructions}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Link
            href={`/admin/orders/${order.id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Update Status
          </Link>
          <Link
            href="/admin/orders"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
          >
            Back to List
          </Link>
        </div>
      </div>
    </div>
  );
}
