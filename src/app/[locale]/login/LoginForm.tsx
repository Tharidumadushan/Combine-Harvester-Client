import { Loader2 } from "lucide-react";

interface LoginFormProps {
    loading: boolean;
    loginFormData:{
        email: string
        password: string
    };
    handleSubmit:(e: React.FormEvent<HTMLFormElement>)=>void;
    handleChange:(e: React.ChangeEvent<HTMLInputElement>)=>void;
}

const LoginForm: React.FC<LoginFormProps> = ({ loading,loginFormData,handleSubmit,handleChange}) => {
  
    return(
        <>
        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6" id="login" autoComplete="true">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              required
              value={loginFormData.email}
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
              value={loginFormData.password}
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
        </>
    );
}

export default LoginForm;