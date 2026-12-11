'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Settings,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Shield,
  Bell,
  Mail,
  Smartphone,
  DollarSign,
  Clock,
  MapPin,
  Phone,
  Globe,
  User,
  Lock,
  Key,
  ToggleLeft,
  ToggleRight,
  Upload,
  Trash2,
  Plus,
  X,
  Edit,
  Eye,
} from 'lucide-react';

interface Setting {
  id: string;
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json' | 'text';
  category: 'general' | 'payment' | 'delivery' | 'notification' | 'security';
  description: string;
  updated_at: string;
}

interface ApiResponse {
  data: {
    items: Setting[];
    meta: {
      total_items: number;
      total_pages: number;
    };
  };
  message: string;
}

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('general');
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editValue, setEditValue] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login?returnUrl=/admin/settings');
      return;
    }
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/settings`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        router.push('/auth/login?returnUrl=/admin/settings');
        return;
      }
      
      if (response.ok) {
        const result: ApiResponse = await response.json();
        setSettings(result.data?.items || []);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch settings');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSetting = async () => {
    if (!editingSetting) return;
    
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/settings/${editingSetting.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          value: editingSetting.type === 'boolean' ? editValue === 'true' : editValue 
        }),
      });

      if (response.ok) {
        setSuccess('Setting updated successfully!');
        setShowEditModal(false);
        setEditingSetting(null);
        fetchSettings();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update setting');
      }
    } catch (error) {
      console.error('Error saving setting:', error);
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSetting = async (setting: Setting) => {
    const newValue = setting.value === 'true' ? 'false' : 'true';
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/settings/${setting.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ value: newValue }),
      });

      if (response.ok) {
        fetchSettings();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update setting');
      }
    } catch (error) {
      console.error('Error toggling setting:', error);
      setError('Network error. Please try again.');
    }
  };

  const getSettingsByCategory = (category: string) => {
    return settings.filter(s => s.category === category);
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      general: Settings,
      payment: DollarSign,
      delivery: Clock,
      notification: Bell,
      security: Shield,
    };
    return icons[category as keyof typeof icons] || Settings;
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      general: 'General',
      payment: 'Payment',
      delivery: 'Delivery',
      notification: 'Notifications',
      security: 'Security',
    };
    return labels[category as keyof typeof labels] || category;
  };

  const renderSettingValue = (setting: Setting) => {
    if (setting.type === 'boolean') {
      return (
        <button
          onClick={() => handleToggleSetting(setting)}
          className="flex items-center gap-2 text-sm"
        >
          {setting.value === 'true' ? (
            <>
              <ToggleRight className="w-5 h-5 text-green-600" />
              <span className="text-green-600 font-medium text-xs">On</span>
            </>
          ) : (
            <>
              <ToggleLeft className="w-5 h-5 text-gray-400" />
              <span className="text-gray-400 font-medium text-xs">Off</span>
            </>
          )}
        </button>
      );
    }
    
    if (setting.type === 'text') {
      return (
        <div className="max-w-md">
          <p className="text-sm text-gray-600 break-words line-clamp-2">{setting.value}</p>
        </div>
      );
    }
    
    return (
      <span className="text-sm text-gray-600">{setting.value}</span>
    );
  };

  const tabs = ['general', 'payment', 'delivery', 'notification', 'security'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading settings...</p>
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
            <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">Manage your application settings</p>
          </div>
          <button 
            onClick={fetchSettings}
            className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center gap-1.5 w-fit"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm">
            <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
            <p className="text-green-600">{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-x-auto mb-6 hover:shadow-lg transition">
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = getCategoryIcon(tab);
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                    activeTab === tab
                      ? 'bg-green-50 text-green-700 border-b-2 border-green-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon size={15} />
                    {getCategoryLabel(tab)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings List */}
        <div className="space-y-3">
          {getSettingsByCategory(activeTab).map((setting) => (
            <div
              key={setting.id}
              className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-4 hover:shadow-lg hover:border-green-400 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900 text-sm">
                      {setting.key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </h3>
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase">
                      {setting.type}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{setting.description}</p>
                  <div className="mt-1.5">
                    {renderSettingValue(setting)}
                  </div>
                </div>
                {setting.type !== 'boolean' && (
                  <button
                    onClick={() => {
                      setEditingSetting(setting);
                      setEditValue(setting.value);
                      setShowEditModal(true);
                    }}
                    className="p-1.5 text-gray-400 hover:text-blue-600 transition rounded"
                  >
                    <Edit size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {getSettingsByCategory(activeTab).length === 0 && (
            <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-8 text-center hover:shadow-lg transition">
              <Settings size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No settings found</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && editingSetting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Edit Setting</h2>
                <p className="text-xs text-gray-500">
                  {editingSetting.key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingSetting(null);
                  setError('');
                }}
                className="p-1.5 hover:bg-gray-100 rounded transition"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Description
                </label>
                <p className="text-sm text-gray-600">{editingSetting.description}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value *
                </label>
                {editingSetting.type === 'text' ? (
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none resize-none"
                  />
                ) : editingSetting.type === 'number' ? (
                  <input
                    type="number"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                )}
              </div>

              {error && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm">
                  <AlertCircle size={16} className="text-red-600 flex-shrink-0" />
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div className="mt-4 flex gap-3">
                <button
                  onClick={handleSaveSetting}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingSetting(null);
                    setError('');
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}