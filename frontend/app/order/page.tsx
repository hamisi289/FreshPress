'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Shirt,
  Truck,
  Clock,
  MapPin,
  Calendar,
  Package,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  User,
  Phone,
  Mail,
  Home,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CreditCard,
  Smartphone,
  Edit3,
  Star,
  X,
} from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: 'wash_fold' | 'ironing' | 'dry_clean';
}

interface Address {
  id: number;
  user_id: number;
  label: string;
  county?: string;
  town?: string;
  estate?: string;
  street?: string;
  building_name?: string;
  house_number?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  delivery_instructions?: string;
  is_default: boolean;
  created_at?: string;
}

const FRESHPRESS_CARE = {
  phone: '0742000000',
  message: 'FreshPress Customer Care - contact us for collection, delivery, or order issues.',
};

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  is_admin: boolean;
  role?: string;
}

export default function OrderPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Order State
  const [cart, setCart] = useState<OrderItem[]>([
    { id: '1', name: 'Wash & Fold', price: 50, quantity: 5, category: 'wash_fold' },
    { id: '2', name: 'Ironing', price: 30, quantity: 3, category: 'ironing' },
  ]);
  
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [selectedPickupAddress, setSelectedPickupAddress] = useState<number | null>(null);
  const [selectedDeliveryAddress, setSelectedDeliveryAddress] = useState<number | null>(null);
  const [sameAddress, setSameAddress] = useState(true);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');

  // Saved addresses (loaded from API)
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressFormData, setAddressFormData] = useState({
    label: 'Home',
    county: '',
    town: '',
    estate: '',
    street: '',
    building_name: '',
    house_number: '',
    landmark: '',
    latitude: '',
    longitude: '',
    delivery_instructions: '',
    is_default: false,
  });
  const [addressFormError, setAddressFormError] = useState('');
  const [addressFormSuccess, setAddressFormSuccess] = useState('');
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // Check authentication and load addresses
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/login?returnUrl=/order');
    } else {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        loadAddresses(token);
        setIsLoading(false);
      } catch (e) {
        router.push('/auth/login?returnUrl=/order');
      }
    }
  }, [router]);

  // Load addresses from API
  const loadAddresses = async (token: string, preferredId?: number | null) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_URL}/addresses/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const list: Address[] = data.data.map((a: any) => ({ ...a, id: Number(a.id) }));
          setAddresses(list);
          const preferred = preferredId != null ? list.find((a) => a.id === Number(preferredId)) : null;
          const def = list.find((a) => a.is_default) || list[0] || null;
          const pick = preferred || def;
          setSelectedPickupAddress((prev) => {
            const prevNum = prev != null ? Number(prev) : null;
            if (prevNum != null && list.some(a => a.id === prevNum)) return prevNum;
            return pick ? pick.id : null;
          });
          setSelectedDeliveryAddress((prev) => {
            const prevNum = prev != null ? Number(prev) : null;
            if (prevNum != null && list.some(a => a.id === prevNum)) {
              return sameAddress ? (pick ? pick.id : prevNum) : prevNum;
            }
            return pick ? pick.id : null;
          });
        }
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    }
  };

  // Handle address form input changes
  const handleAddressFormChange = (field: string, value: string | boolean) => {
    setAddressFormData(prev => ({ ...prev, [field]: value }));
    if (addressFormError) setAddressFormError('');
  };

  // Validate address form
  const validateAddressForm = (): string | null => {
    if (!addressFormData.label) return 'Label is required';
    if (!addressFormData.county?.trim()) return 'County is required';
    if (!addressFormData.town?.trim()) return 'Town is required';
    if (!addressFormData.estate?.trim()) return 'Estate is required';
    if (!addressFormData.street?.trim()) return 'Street is required';
    if (!addressFormData.landmark?.trim()) return 'Landmark is required';
    return null;
  };

  // Save address (create or update)
  const handleSaveAddress = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const validationError = validateAddressForm();
    if (validationError) {
      setAddressFormError(validationError);
      return;
    }

    setIsSavingAddress(true);
    setAddressFormError('');
    setAddressFormSuccess('');

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const method = editingAddress ? 'PUT' : 'POST';
      const url = editingAddress
        ? `${API_URL}/addresses/${editingAddress.id}`
        : `${API_URL}/addresses/`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...addressFormData,
          latitude: addressFormData.latitude ? parseFloat(addressFormData.latitude) : null,
          longitude: addressFormData.longitude ? parseFloat(addressFormData.longitude) : null,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAddressFormSuccess(editingAddress ? 'Address updated!' : 'Address saved!');
        const savedId = data.data?.id ?? editingAddress?.id ?? null;
        await loadAddresses(token, savedId != null ? Number(savedId) : null);
        if (savedId != null) {
          const sid = Number(savedId);
          setSelectedPickupAddress(sid);
          if (sameAddress) setSelectedDeliveryAddress(sid);
        }
        setShowAddressForm(false);
        setEditingAddress(null);
        setAddressFormData({
          label: 'Home', county: '', town: '', estate: '', street: '',
          building_name: '', house_number: '', landmark: '',
          latitude: '', longitude: '', delivery_instructions: '', is_default: false,
        });
        setTimeout(() => setAddressFormSuccess(''), 3000);
      } else {
        const detail = data?.detail;
        const msg = typeof detail === 'string' ? detail : Array.isArray(detail) ? detail.map((d: any) => d?.msg || JSON.stringify(d)).join(', ') : (data?.message || 'Failed to save address');
        setAddressFormError(msg);
        if (!editingAddress && response.status === 404) {
          setAddressFormError('Address endpoint not found. Ensure the backend is running and up to date.');
        } else {
          setAddressFormError(msg || 'Failed to save address');
        }
      }
    } catch (err) {
      setAddressFormError('Network error. Please check your connection.');
    } finally {
      setIsSavingAddress(false);
    }
  };

  // Edit address
  const handleEditAddress = (addr: Address) => {
    setEditingAddress(addr);
    setAddressFormData({
      label: addr.label,
      county: addr.county || '',
      town: addr.town || '',
      estate: addr.estate || '',
      street: addr.street || '',
      building_name: addr.building_name || '',
      house_number: addr.house_number || '',
      landmark: addr.landmark || '',
      latitude: addr.latitude?.toString() || '',
      longitude: addr.longitude?.toString() || '',
      delivery_instructions: addr.delivery_instructions || '',
      is_default: addr.is_default,
    });
    setShowAddressForm(true);
  };

  // Delete address
  const handleDeleteAddress = async (addr: Address) => {
    if (!confirm(`Delete "${addr.label}" address? This cannot be undone.`)) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_URL}/addresses/${addr.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        await loadAddresses(token);
        // Clear selection if deleted address was selected
        if (selectedPickupAddress === addr.id) setSelectedPickupAddress(null);
        if (selectedDeliveryAddress === addr.id) setSelectedDeliveryAddress(null);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete address');
      }
    } catch (err) {
      alert('Network error. Please check your connection.');
    }
  };

  // Set default address
  const handleSetDefault = async (addr: Address) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_URL}/addresses/${addr.id}/set-default`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        await loadAddresses(token);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to set default');
      }
    } catch (err) {
      alert('Network error. Please check your connection.');
    }
  };

  // Format address for display
  const formatAddressDisplay = (addr: Address): string => {
    const parts: string[] = [];
    if (addr.estate) parts.push(addr.estate);
    if (addr.street) parts.push(addr.street);
    if (addr.building_name) parts.push(`Building: ${addr.building_name}`);
    if (addr.house_number) parts.push(`House: ${addr.house_number}`);
    if (addr.town) parts.push(addr.town);
    if (addr.county) parts.push(addr.county);
    if (addr.landmark) parts.push(`Near: ${addr.landmark}`);
    return parts.join(', ') || 'Address not specified';
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 500 ? 0 : 100;
  const total = subtotal + deliveryFee;

  // Update quantity
  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCart(cart.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    ));
  };

  // Remove item
  const removeItem = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // Available services for adding items
  const availableServices = [
    { id: '1', name: 'Wash & Fold', price: 50, category: 'wash_fold' as const },
    { id: '2', name: 'Ironing', price: 30, category: 'ironing' as const },
    { id: '3', name: 'Dry Cleaning', price: 40, category: 'dry_clean' as const },
  ];

  // Add item (cycles through available services)
  const addSampleItem = () => {
    const existingIds = new Set(cart.map(item => item.id));
    const nextService = availableServices.find(s => !existingIds.has(s.id));
    
    if (nextService) {
      const newItem: OrderItem = {
        id: nextService.id,
        name: nextService.name,
        price: nextService.price,
        quantity: 1,
        category: nextService.category,
      };
      setCart([...cart, newItem]);
    }
  };

  useEffect(() => {
    if (sameAddress && selectedPickupAddress != null) {
      setSelectedDeliveryAddress(selectedPickupAddress);
    }
  }, [sameAddress, selectedPickupAddress]);
  // Get min date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Handle order submission
  const handleSubmitOrder = async () => {
    const effectiveDelivery = sameAddress ? selectedPickupAddress : selectedDeliveryAddress;
    if (!selectedPickupAddress || !effectiveDelivery) {
      alert('Please select a pickup and delivery address');
      return;
    }
    if (!pickupDate || !pickupTime) {
      alert('Please select pickup date and time');
      return;
    }
    if (cart.length === 0) {
      alert('Your cart is empty. Please add items to continue.');
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');

      const pickupAddr = addresses.find(a => a.id === selectedPickupAddress);
      const deliveryAddr = addresses.find(a => a.id === effectiveDelivery);

      // Prepare order data
      const orderData = {
        user_id: user?.id,
        items: cart.map(item => ({
          service_name: item.name,
          price: item.price,
          quantity: item.quantity,
          category: item.category
        })),
        pickup_address_id: selectedPickupAddress,
        delivery_address_id: effectiveDelivery,
        pickup_address: pickupAddr ? formatAddressDisplay(pickupAddr) : undefined,
        delivery_address: deliveryAddr ? formatAddressDisplay(deliveryAddr) : undefined,
        pickup: { date: pickupDate, time: pickupTime },
        delivery_date: deliveryDate,
        special_instructions: specialInstructions,
        payment_method: paymentMethod,
        total_amount: total,
        subtotal: subtotal,
        delivery_fee: deliveryFee
      };

      // Send to backend
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        const data = await response.json();
        setOrderId(data.data?.order_number || 'ORD-' + Math.random().toString(36).slice(2, 10).toUpperCase());
        setOrderSuccess(true);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Order API failed:', errorData);
        setOrderId('');
        setOrderSuccess(false);
        alert('Failed to place order. Please try again or contact support.');
      }
    } catch (error) {
      console.error('Error submitting order:', error);
      setOrderId('');
      setOrderSuccess(false);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Show success page
  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-20">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Order Confirmed!</h1>
            <p className="text-gray-600 mb-4">
              Thank you for your order. We've received your laundry request.
            </p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-500">Order Number</p>
              <p className="text-2xl font-bold text-green-600">{orderId}</p>
            </div>
            <div className="space-y-3 mb-8 text-left">
              <div className="flex items-center gap-3 text-gray-600">
                <Truck className="w-5 h-5 text-green-600" />
                <span>Pickup scheduled for {pickupDate} at {pickupTime}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Clock className="w-5 h-5 text-green-600" />
                <span>Estimated delivery within 24 hours</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Smartphone className="w-5 h-5 text-green-600" />
                <span>You'll receive SMS updates on your order status</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={user?.is_admin ? '/admin/dashboard' : '/client/dashboard'}
                className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition text-center"
              >
                View Dashboard
              </Link>
              <Link
                href="/"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition text-center"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Place Your Order
          </h1>
          <p className="text-gray-600">
            Hello, {user?.name?.split(' ')[0] || 'Customer'}! Let's get your laundry done.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Order Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Steps */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                {['Cart', 'Details', 'Payment'].map((label, idx) => (
                  <div key={idx} className="flex items-center flex-1">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                      step > idx + 1 ? 'bg-green-600 text-white' :
                      step === idx + 1 ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md' :
                      'bg-gray-200 text-gray-500'
                    }`}>
                      {step > idx + 1 ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                    </div>
                    {idx < 2 && (
                      <div className={`flex-1 h-0.5 mx-2 ${
                        step > idx + 1 ? 'bg-green-600' : 'bg-gray-200'
                      }`} />
                    )}
                    <span className={`hidden md:inline text-sm ml-2 ${
                      step === idx + 1 ? 'font-semibold text-gray-900' : 'text-gray-500'
                    }`}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 1: Cart */}
            {step === 1 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-green-600" />
                      Your Order
                    </h2>
                    <button
                      onClick={addSampleItem}
                      className="text-sm text-green-600 hover:text-green-700 font-medium"
                    >
                      + Add Item
                    </button>
                  </div>
                </div>
                
                {cart.length === 0 ? (
                  <div className="p-12 text-center">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Your cart is empty</p>
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-2 text-green-600 hover:text-green-700"
                    >
                      Browse Services <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-gray-100">
                      {cart.map((item) => (
                        <div key={item.id} className="p-6 flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{item.name}</h3>
                            <p className="text-sm text-gray-500">KES {item.price} per kg/piece</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border border-gray-200 rounded-lg">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="p-2 hover:bg-gray-50 transition"
                              >
                                <Minus className="w-4 h-4 text-gray-600" />
                              </button>
                              <span className="w-12 text-center font-medium">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="p-2 hover:bg-gray-50 transition"
                              >
                                <Plus className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>
                            <div className="w-24 text-right">
                              <p className="font-semibold text-gray-900">
                                KES {item.price * item.quantity}
                              </p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-2 text-gray-400 hover:text-red-500 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="p-6 bg-gray-50 border-t border-gray-100">
                      <div className="space-y-2">
                        <div className="flex justify-between text-gray-600">
                          <span>Subtotal</span>
                          <span>KES {subtotal}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Delivery Fee</span>
                          <span>{deliveryFee === 0 ? 'Free' : `KES ${deliveryFee}`}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                          <span>Total</span>
                          <span className="text-green-600">KES {total}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => setStep(2)}
                        disabled={cart.length === 0}
                        className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Continue to Details
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 2: Details */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Address Selection */}
<div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-green-600" />
                    Pickup & Delivery Address
                  </h2>

                  {/* Same address toggle */}
                  <div className="flex items-center gap-2 mb-4 p-3 bg-green-50 rounded-lg">
                    <input
                      type="checkbox"
                      id="sameAddress"
                      checked={sameAddress}
                      onChange={(e) => {
                        setSameAddress(e.target.checked);
                        if (e.target.checked && selectedPickupAddress) {
                          setSelectedDeliveryAddress(selectedPickupAddress);
                        }
                      }}
                      className="text-green-600 focus:ring-green-500"
                    />
                    <label htmlFor="sameAddress" className="text-sm font-medium text-green-700 cursor-pointer">
                      Same as pickup address
                    </label>
                  </div>

                  {/* Pickup Address */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-green-600" /> Pickup Address
                    </h3>
                    {addresses.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">No saved addresses</p>
                    ) : (
                      <div className="space-y-2">
                        {addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className={`p-3 border-2 rounded-xl cursor-pointer transition ${
                              selectedPickupAddress === addr.id
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-green-300'
                            }`}
                            onClick={() => {
                              setSelectedPickupAddress(addr.id);
                              if (sameAddress) setSelectedDeliveryAddress(addr.id);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900 text-sm">{addr.label}</span>
                                {addr.is_default && (
                                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Default</span>
                                )}
                                {addr.label === 'Home' && <Home className="w-3 h-3 text-gray-400" />}
                              </div>
                              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => handleEditAddress(addr)} className="p-1 text-blue-500 hover:bg-blue-50 rounded"><Edit3 className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleSetDefault(addr)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Star className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteAddress(addr)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{formatAddressDisplay(addr)}</p>
                            {addr.delivery_instructions && (
                              <p className="text-xs text-gray-400 mt-0.5">Note: {addr.delivery_instructions}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Delivery Address (only if different) */}
                  {!sameAddress && (
                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-green-600" /> Delivery Address
                      </h3>
                      <div className="space-y-2">
                        {addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className={`p-3 border-2 rounded-xl cursor-pointer transition ${
                              selectedDeliveryAddress === addr.id
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-green-300'
                            }`}
                            onClick={() => setSelectedDeliveryAddress(addr.id)}
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-900 text-sm">{addr.label}</span>
                              {addr.is_default && (
                                <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Default</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{formatAddressDisplay(addr)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressFormData({
                        label: 'Home', county: '', town: '', estate: '', street: '',
                        building_name: '', house_number: '', landmark: '',
                        latitude: '', longitude: '', delivery_instructions: '', is_default: false,
                      });
                      setAddressFormError('');
                      setAddressFormSuccess('');
                      setShowAddressForm(true);
                    }}
                    className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add New Address
                  </button>

                  {showAddressForm && (
                    <div className="mt-4 p-4 border border-green-200 rounded-xl bg-gray-50 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">
                          {editingAddress ? 'Edit Address' : 'Add New Address'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => { setShowAddressForm(false); setEditingAddress(null); setAddressFormError(''); }}
                          className="p-1 text-gray-500 hover:text-gray-700 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {addressFormError && (
                        <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> {addressFormError}
                        </div>
                      )}
                      {addressFormSuccess && (
                        <div className="p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4" /> {addressFormSuccess}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Label *</label>
                          <select
                            value={addressFormData.label}
                            onChange={(e) => handleAddressFormChange('label', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                          >
                            <option value="Home">Home</option>
                            <option value="Office">Office</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">County *</label>
                          <input
                            type="text"
                            value={addressFormData.county}
                            onChange={(e) => handleAddressFormChange('county', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="e.g. Kisii"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Town *</label>
                          <input
                            type="text"
                            value={addressFormData.town}
                            onChange={(e) => handleAddressFormChange('town', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="e.g. Kisii Town"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Estate *</label>
                          <input
                            type="text"
                            value={addressFormData.estate}
                            onChange={(e) => handleAddressFormChange('estate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="e.g. Nyanchwa"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Street *</label>
                          <input
                            type="text"
                            value={addressFormData.street}
                            onChange={(e) => handleAddressFormChange('street', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="Street or road"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Landmark *</label>
                          <input
                            type="text"
                            value={addressFormData.landmark}
                            onChange={(e) => handleAddressFormChange('landmark', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="Nearby landmark"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Building Name</label>
                          <input
                            type="text"
                            value={addressFormData.building_name}
                            onChange={(e) => handleAddressFormChange('building_name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">House Number</label>
                          <input
                            type="text"
                            value={addressFormData.house_number}
                            onChange={(e) => handleAddressFormChange('house_number', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Instructions</label>
                        <textarea
                          value={addressFormData.delivery_instructions}
                          onChange={(e) => handleAddressFormChange('delivery_instructions', e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                          placeholder="Gate code, call on arrival, etc."
                        />
                      </div>

                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={addressFormData.is_default}
                          onChange={(e) => handleAddressFormChange('is_default', e.target.checked)}
                          className="text-green-600 focus:ring-green-500"
                        />
                        Set as default address
                      </label>

                      <div className="flex gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => { setShowAddressForm(false); setEditingAddress(null); setAddressFormError(''); }}
                          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveAddress}
                          disabled={isSavingAddress}
                          className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-sm font-semibold hover:shadow disabled:opacity-50"
                        >
                          {isSavingAddress ? 'Saving...' : (editingAddress ? 'Update Address' : 'Save Address')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FreshPress Customer Care */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs font-semibold text-blue-800 mb-1">FreshPress Customer Care</p>
                    <p className="text-xs text-blue-700">📞 {FRESHPRESS_CARE.phone}</p>
                    <p className="text-xs text-blue-600">{FRESHPRESS_CARE.message}</p>
                  </div>
                </div>

                {/* Pickup Schedule */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-green-600" />
                    Schedule Pickup
                  </h2>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Date
                      </label>
                      <input
                        type="date"
                        min={getMinDate()}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Time
                      </label>
                      <select
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">Select time</option>
                        <option value="08:00">8:00 AM - 10:00 AM</option>
                        <option value="10:00">10:00 AM - 12:00 PM</option>
                        <option value="12:00">12:00 PM - 2:00 PM</option>
                        <option value="14:00">2:00 PM - 4:00 PM</option>
                        <option value="16:00">4:00 PM - 6:00 PM</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      rows={3}
                      placeholder="Any special requests? (e.g., delicate items, no starch, etc.)"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    disabled={!selectedPickupAddress || (!sameAddress && !selectedDeliveryAddress) || !pickupDate || !pickupTime}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue to Payment
                  </button>
                </div>
                {(!selectedPickupAddress || (!sameAddress && !selectedDeliveryAddress) || !pickupDate || !pickupTime) && (
                  <p className="text-xs text-amber-700 mt-2">
                    To continue: {!selectedPickupAddress ? 'select a pickup address' : (!sameAddress && !selectedDeliveryAddress) ? 'select a delivery address' : !pickupDate ? 'choose a pickup date' : 'choose a pickup time'}.
                  </p>
                )}
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-green-600" />
                    Payment Method
                  </h2>
                  
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:border-green-300 transition">
                      <input
                        type="radio"
                        name="payment"
                        value="mpesa"
                        checked={paymentMethod === 'mpesa'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-green-600 focus:ring-green-500"
                      />
                      <Smartphone className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="font-semibold text-gray-900">M-Pesa</p>
                        <p className="text-sm text-gray-500">Pay using M-Pesa on delivery</p>
                      </div>
                    </label>
                    
                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:border-green-300 transition">
                      <input
                        type="radio"
                        name="payment"
                        value="cash"
                        checked={paymentMethod === 'cash'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-green-600 focus:ring-green-500"
                      />
                      <div className="w-6 h-6 flex items-center justify-center text-xl">💵</div>
                      <div>
                        <p className="font-semibold text-gray-900">Cash on Delivery</p>
                        <p className="text-sm text-gray-500">Pay when we deliver your laundry</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                  <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Items ({cart.reduce((sum, i) => sum + i.quantity, 0)} units)</span>
                      <span className="font-medium">KES {subtotal}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Delivery</span>
                      <span className="font-medium">{deliveryFee === 0 ? 'Free' : `KES ${deliveryFee}`}</span>
                    </div>
                    <div className="border-t border-green-200 pt-2 mt-2">
                      <div className="flex justify-between font-bold text-gray-900">
                        <span>Total to Pay</span>
                        <span className="text-green-600 text-xl">KES {total}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Place Order
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Logged in as</p>
                    <p className="font-semibold text-gray-900">{user?.name || 'Customer'}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{user?.email || 'customer@example.com'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{user?.phone || '+254 742 000 000'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Why Choose Us?</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Truck className="w-4 h-4 text-green-600" />
                    <span>Free delivery over KES 500</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-green-600" />
                    <span>24-hour turnaround</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Shirt className="w-4 h-4 text-green-600" />
                    <span>Professional cleaning</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}