'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Lock, ArrowRight, LogIn, Loader2, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const registered = searchParams.get('registered');
    if (registered === 'true') {
      setSuccessMessage('Account created successfully! Please login.');
    }
  }, [searchParams]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      const cleanPhone = phone.replace(/\s/g, '');
      const phoneRegex = /^[0-9]{10,12}$/;
      if (!phoneRegex.test(cleanPhone)) {
        newErrors.phone = 'Enter a valid phone number (e.g., 0742000000)';
      }
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setSuccessMessage('');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const cleanPhone = phone.replace(/\s/g, '');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          phone: cleanPhone,
          password: password,
        }),
      });

      const loginData = await loginResponse.json();
      console.log('Login response:', loginData);

      if (loginResponse.ok && loginData.success) {
        const token = loginData.data?.access_token;
        
        if (!token) {
          throw new Error('No token received from server');
        }

        const userResponse = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
        });

        const userData = await userResponse.json();
        console.log('User data response:', userData);

        if (userResponse.ok && userData.success) {
          const user = userData.data;
          
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          window.dispatchEvent(new Event('storage'));
          
          const isAdmin = user.is_admin === true || user.role === 'admin';
          const returnUrl = searchParams.get('returnUrl');
          
          if (isAdmin) {
            router.push(returnUrl || '/admin/dashboard');
          } else {
            router.push(returnUrl || '/client/dashboard');
          }
        } else {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const user = {
              id: payload.sub,
              name: payload.name || 'User',
              phone: payload.phone || cleanPhone,
              email: payload.email || '',
              is_admin: payload.is_admin || false,
              role: payload.is_admin ? 'admin' : 'client'
            };
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            window.dispatchEvent(new Event('storage'));
            
            const isAdmin = user.is_admin === true;
            const returnUrl = searchParams.get('returnUrl');
            
            if (isAdmin) {
              router.push(returnUrl || '/admin/dashboard');
            } else {
              router.push(returnUrl || '/client/dashboard');
            }
          } catch (err) {
            console.error('Failed to get user data:', err);
            setApiError('Login successful but failed to get user information.');
          }
        }
      } else {
        const errorMsg = loginData.message || loginData.detail || loginData.error || 'Invalid phone number or password';
        setApiError(errorMsg);
        console.error('Login failed:', loginData);
      }
    } catch (error) {
      console.error('Login error:', error);
      setApiError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border-2 border-gray-300 hover:shadow-lg hover:border-green-400 transition-all duration-200">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <LogIn className="w-7 h-7 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your FreshPress account</p>
        </div>

        {successMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            <p className="text-green-700 text-sm">{successMessage}</p>
          </div>
        )}

        {apiError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-600 text-sm">{apiError}</p>
          </div>
        )}

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 mb-6 border border-green-100">
          <div className="flex items-center justify-center gap-3 text-xs text-green-700 font-medium">
            <span>✓ Free pickup & delivery</span>
            <span className="w-1 h-1 bg-green-300 rounded-full" />
            <span>✓ Pay after delivery</span>
            <span className="w-1 h-1 bg-green-300 rounded-full" />
            <span>✓ Quality guaranteed</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0742 000 000"
                disabled={loading}
                className={`w-full pl-9 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm disabled:bg-gray-100 disabled:cursor-not-allowed transition ${
                  errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}
              />
            </div>
            {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={loading}
                className={`w-full pl-9 pr-10 py-2.5 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm disabled:bg-gray-100 disabled:cursor-not-allowed transition ${
                  errors.password ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
          </div>

          <div className="text-right">
            <Link href="/auth/recover" className="text-sm text-green-600 hover:text-green-700 font-medium">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold text-sm hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-center text-gray-500 text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-green-600 font-semibold hover:text-green-700 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs text-gray-500 font-mono">
            API URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
          </p>
          <p className="text-xs text-gray-500 font-mono mt-1">
            Check console (F12) for debug info
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
