'use client';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import toast, { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext'; // 1. Import the hook
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { RegisterFormData, UserRole } from '../../../types/userData'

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


  const handleRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const loginRes = await api.post('/auth/register', loginFormData);


  }
  //#endregion

  //--------------------------------------------------------------------------

  //#region User Login Part
  const [loginFormData, setloginFormData] = useState({
    email: '',
    password: ''
  });

  const handleLogChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setloginFormData({ ...loginFormData, [e.target.name]: e.target.value });
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Step 1: Login to get the Access Token
      const loginRes = await api.post('/auth/login', loginFormData);
      const { accessToken } = loginRes.data;

      // Step 2: Store token in localStorage for the Axios interceptor
      localStorage.setItem('accessToken', accessToken);
      //cookieStore.set('isLoggedIn', 'true');

      // Step 3: Fetch the full profile to get first_name, last_name, etc.
      // This is crucial for your Header and Dashboard widgets
      const userRes = await api.get('/users/me');

      // Step 4: Save the full user object to Context [cite: 124-135]
      setUser(userRes.data);

      toast.success('Login successful!');

      // Step 5: Redirect - the context now already has the user!
      router.push('/en/dashboard');

    } catch (error: unknown) {
      const msg = 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };
  //#endregion



  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('/paddy-bg-soft2.jpeg')] p-4">
      <Toaster position="top-right" />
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