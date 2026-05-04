'use client';

import { useRouter } from 'next/navigation';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { RegisterFormData, UserRole } from '../../../types/userData'
import { ApiErrorResponse } from '@/types/api';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth(); // 2. Grab setUser from Context
  const [loading, setLoading] = useState(false);
  const [register, setRegister] = useState(false);

  //#region User Registration Part
  const [registerFormData, setRegisterFormData] = useState<RegisterFormData>({
    email: '',
    phone_number: '',
    password: '',
    role: null,
    first_name: '',
    last_name: '',
    business_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state_province: '',
    postal_code: '',
    country: '',
  });

  const setRole = (role: UserRole | null) => {
    setRegisterFormData(prev => ({ ...prev, role: role }));
  }

  const handleRegChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegisterFormData({ ...registerFormData, [e.target.name]: e.target.value });
  };

  // ============================================
  // SEND REGISTER REQUEST
  // ============================================
  const handleRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/register', registerFormData);
      console.log('Register Response:', response);

      if (response.status === 201 || response.status === 200) {
        toast.success(response.data?.message || 'Successfully created the account!');
        setRegister(false);
        router.push('/en/login');
      }

    } catch (error: unknown) {
      console.error('Registration Error:', error);
      // HANDLE SERVER ERRORS
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        console.log(error.response?.data?.message || error.response?.data?.errors);
        toast.error(error.response?.data?.message ||'Registration failed');

      } else { toast.error('Unexpected error occurred'); }

    } finally {
      setLoading(false);
    }
  };

  //#endregion

  //-----------------------------------------------------------------------------------------------------------------------

  //#region User Login Part
  const [loginFormData, setloginFormData] = useState({
    email: '',
    password: ''
  });

  const handleLogChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setloginFormData({ ...loginFormData, [e.target.name]: e.target.value });
  };

   // ============================================
   // SEND Login REQUEST
   // ============================================
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Login to get the Access Token
      const loginRes = await api.post('/auth/login', loginFormData);
      if (loginRes.status === 201 || loginRes.status === 200) {
        const { accessToken } = loginRes.data;

        // Step 2: Store token in localStorage for the Axios interceptor
        localStorage.setItem('accessToken', accessToken);
        const userRes = await api.get('/users/me');
        if (userRes.status === 201 || userRes.status === 200) {
          setUser(userRes.data);
          toast.success('Login successful!');
          router.push('/en/dashboard');
        }else{
          toast.error('Unable to get User Details');
        }
      }
    } catch (error: unknown) {
      console.error('Login Error:', error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        console.log(error.response?.data?.message || error.response?.data?.errors);
        toast.error('Login failed. Please try again.');

      } else { toast.error('Unexpected error occurred'); }
    } finally {
      setLoading(false);
    }
  };
  //#endregion


  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('/paddy-bg-soft2.jpeg')] p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-10 border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-40 h-15 rounded-full bg-green-100 text-green-600 mb-4">
            <img src='/logo.png' alt='Logo' />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{register ? 'Register' : 'Login'}</h1>
        </div>

        {!register ? (
          <LoginForm
            loading={loading}
            loginFormData={loginFormData}
            handleChange={handleLogChange}
            handleSubmit={handleLoginSubmit}
          />
        ) : (
          <RegisterForm
            loading={loading}
            registerFormData={registerFormData}
            handleChange={handleRegChange}
            handleSubmit={handleRegSubmit}
            setRole={setRole}
          />
        )}

        <div className="mt-6 text-center text-sm text-gray-500">
          {register ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setRegister(!register)}
            className="text-green-600 hover:text-green-700 font-medium"
          >
            {register ? 'Login here' : 'Register here'}
          </button>
        </div>
      </div>
    </div>
  );
}