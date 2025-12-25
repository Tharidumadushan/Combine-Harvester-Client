// src/app/login/page.tsx
'use client'; // Required because this page handles user input (Client Component)

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/services/api'; // Import our helper
import toast, { Toaster } from 'react-hot-toast'; // For notifications
import { Tractor, Loader2 } from 'lucide-react'; // Icons
import { useState } from 'react';

export default function LoginPage() {

  const router = useRouter();
  const [loading,setLoading] = useState(false);
  const [formData,setFormData] = useState({
    email: '',
    password: ''
  });

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
    debugger;
      // 1. Call your Express Backend
      const response = await api.post('/auth/login', formData);

      // 2. Extract data from response
      const { accessToken, role } = response.data;

      // 3. Store Access Token (LocalStorage is simplest for MVP)
      // The Refresh Token is automatically handled by the browser (HttpOnly cookie)
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('userRole', role);

      toast.success('Login successful!');

      // 4. Redirect based on User Role
      if (role === 'FARMER') {
        router.push('/dashboard/farmer');
      } else if (role === 'HARVESTER_OWNER') {
        router.push('/dashboard/owner');
      } else if (role === 'SYSTEM_ADMIN') {
        router.push('/admin');
      } else {
        router.push('/');
      }

    } catch (error: unknown) {
      console.error(error);
      //const msg = error.response?.data?.message || 'Login failed. Please try again.';
      const msg = 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      {/* Toast Notification Container */}
      <Toaster position="top-right" />

      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-gray-100">
        
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-4">
            <Tractor size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Harvester Login</h1>
          <p className="text-gray-500 mt-2">Enter your credentials to access your account</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              placeholder="farmer@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center"
          >
            {loading? (
              <>
                <Loader2 className="animate-spin mr-2" size={20} />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-green-600 hover:text-green-700 font-medium">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}