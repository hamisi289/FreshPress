'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Shield,
  Bell,
  Save,
  AlertCircle,
  CheckCircle,
  Loader2,
  Eye,
  EyeOff,
  LayoutDashboard,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Truck,
  ToggleLeft,
  ToggleRight,
  Smartphone,
  Mail,
  Clock,
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  is_admin: boolean;
  role?: string;
}

export default function ClientSettings() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState(false);

  const [notifications, setNotifications] = useState({
    emailOrders: true,
    emailPromotions: false,
    smsUpdates: true,
    smsDeliveries: true,
    smsPromotions: false,
    pushNotifications: true,
  });
  const [notifyingSettings, setNotifyingSettings] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/login?returnUrl=/client/settings');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.is_admin || parsedUser.role === 'admin') {
        router.push('/admin/dashboard');
        return;
      }
      setUser(parsedUser);
      setIsLoading(false);
    } catch (e) {
      router.push('/auth/login');
    }
  }, [router]);

  const validatePassword = () => {
    const newErrors: Record<string, string> = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }

    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validatePassword()) return;

    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: passwordData.currentPassword,
          new_password: passwordData.newPassword,
        }),
      });

      if (response.ok) {
        setSuccess('Password changed successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to change password');
      }
    } catch (err) {
      console.error('Error changing password:', err);
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNotification = async (key: keyof typeof notifications) => {
    const newValue = !notifications[key];

    setNotifications((prev) => ({ ...prev, [key]: newValue }));

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/client/settings/notifications`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          [key]: newValue,
        }),
      });
    } catch {
      setNotifications((prev) => ({ ...prev, [key]: !newValue }));
      setError('Failed to update notification settings');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/client/dashboard' },
    { id: 'profile', label: 'Profile', icon: User, href: '/client/profile' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/client/settings' },
  ];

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

              <Link href="/client/dashboard" className="flex items-center gap-2">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-1.5">
                  <Truck size={18} className="text-white" />
                </div>
                <span className="font-semibold text-gray-900">FreshPress</span>
                <span className="hidden sm:inline text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                  My Account
                </span>
              </Link>
            </div>

            <div className="hidden lg:flex items-center gap-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === 'settings';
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
                  {user?.name?.charAt(0).toUpperCase() || 'C'}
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
                const isActive = item.id === 'settings';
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
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500">Manage your account security and notifications</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm">
            <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
            <p className="text-green-600">{success}</p>
          </div>
        )}

        {/* Change Password */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden hover:shadow-lg transition">
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-gray-600" />
              <h2 className="font-semibold text-gray-900">Change Password</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Update your account password regularly for security
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="p-6 space-y-5">
            {/* Current Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  className={`w-full pl-9 pr-9 py-2.5 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm transition ${
                    passwordErrors.currentPassword
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPasswords ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
              {passwordErrors.currentPassword && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  className={`w-full pl-9 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm transition ${
                    passwordErrors.newPassword
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                />
              </div>
              {passwordErrors.newPassword && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className={`w-full pl-9 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm transition ${
                    passwordErrors.confirmPassword
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                />
              </div>
              {passwordErrors.confirmPassword && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-medium hover:shadow-md transition flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden hover:shadow-lg transition">
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-gray-600" />
              <h2 className="font-semibold text-gray-900">Notifications</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Choose how you want to receive updates about your orders
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Order Updates</p>
                  <p className="text-xs text-gray-500">Receive email notifications for order status</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleNotification('emailOrders')}
                className="text-gray-400 hover:text-green-600 transition"
              >
                {notifications.emailOrders ? (
                  <ToggleRight size={28} className="text-green-600" />
                ) : (
                  <ToggleLeft size={28} />
                )}
              </button>
            </div>

            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Promotions & Offers</p>
                  <p className="text-xs text-gray-500">Receive emails about discounts and offers</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleNotification('emailPromotions')}
                className="text-gray-400 hover:text-green-600 transition"
              >
                {notifications.emailPromotions ? (
                  <ToggleRight size={28} className="text-green-600" />
                ) : (
                  <ToggleLeft size={28} />
                )}
              </button>
            </div>

            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone size={18} className="text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">SMS Updates</p>
                  <p className="text-xs text-gray-500">Get text messages for order updates</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleNotification('smsUpdates')}
                className="text-gray-400 hover:text-green-600 transition"
              >
                {notifications.smsUpdates ? (
                  <ToggleRight size={28} className="text-green-600" />
                ) : (
                  <ToggleLeft size={28} />
                )}
              </button>
            </div>

            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Delivery Alerts</p>
                  <p className="text-xs text-gray-500">SMS alerts when your laundry is out for delivery</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleNotification('smsDeliveries')}
                className="text-gray-400 hover:text-green-600 transition"
              >
                {notifications.smsDeliveries ? (
                  <ToggleRight size={28} className="text-green-600" />
                ) : (
                  <ToggleLeft size={28} />
                )}
              </button>
            </div>

            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone size={18} className="text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">SMS Promotions</p>
                  <p className="text-xs text-gray-500">Receive promotional messages via SMS</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleNotification('smsPromotions')}
                className="text-gray-400 hover:text-green-600 transition"
              >
                {notifications.smsPromotions ? (
                  <ToggleRight size={28} className="text-green-600" />
                ) : (
                  <ToggleLeft size={28} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden hover:shadow-lg transition">
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-gray-600" />
              <h2 className="font-semibold text-gray-900">Account Security</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Information about your account</p>
          </div>

          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm text-gray-500">Account ID</p>
                <p className="text-sm font-mono text-gray-900">{user?.id}</p>
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm text-gray-500">Account Type</p>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
                  Customer
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm text-gray-500">Registered Phone</p>
                <p className="text-sm text-gray-900">{user?.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
