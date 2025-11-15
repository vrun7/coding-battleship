import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';
import { Sword, Mail, Lock, LogIn } from 'lucide-react';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axiosInstance.post('/api/auth/login', formData);
      login(response.data.user, response.data.token);
      navigate('/lobby');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden">

      {/* Light Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-gray-200 to-gray-300"></div>
      <div className="absolute -top-32 -left-32 w-72 h-72 bg-primary/30 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-300/30 rounded-full blur-3xl animate-ping"></div>

      <div className="max-w-md w-full relative animate-fade-in">
        
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/50 backdrop-blur-lg animate-float shadow-lg">
            <Sword className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-5xl font-extrabold text-gray-900 mt-3 tracking-wide drop-shadow-md">
            CodeClash
          </h1>
          <p className="text-gray-700 text-lg italic">Battle. Code. Conquer.</p>
        </div>

        {/* Login Box */}
        <div className="p-8 rounded-2xl bg-white/60 backdrop-blur-xl shadow-2xl border border-white/40 animate-slide-up">

          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Welcome Back</h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 animate-shake text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full bg-white rounded-lg border border-gray-300 pl-11 pr-3 py-3 focus:ring-2 focus:ring-primary focus:border-primary text-gray-900 placeholder-gray-500"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-white rounded-lg border border-gray-300 pl-11 pr-3 py-3 focus:ring-2 focus:ring-primary focus:border-primary text-gray-900 placeholder-gray-500"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Logging in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" /> Login
                </>
              )}
            </button>
          </form>

          <p className="text-center text-gray-700 mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary font-semibold hover:underline">
              Sign up
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
