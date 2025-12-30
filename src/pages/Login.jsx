import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Building2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, userProfile } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🔵 Login form submitted');
    console.log('📧 Email:', email);
    
    if (!email || !password) {
      console.log('❌ Validation failed: missing fields');
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setLoading(true);
      console.log('🔄 Calling login function...');
      await login(email, password);
      console.log('✅ Login successful');
      
      // Navigation will happen via useEffect when userProfile is set
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      setError('Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
      console.log('🔵 Login loading finished');
    }
  };

  // Navigate after successful login and profile fetch
  useEffect(() => {
    if (userProfile) {
      console.log('👤 User profile loaded:', userProfile);
      const roleDashboard = {
        admin: '/admin',
        central: '/central',
        sub: '/sub',
        issuer: '/issuer'
      };
      const destination = roleDashboard[userProfile.role] || '/';
      console.log('🚀 Navigating to:', destination);
      navigate(destination);
    } else {
      console.log('⏳ Waiting for user profile...');
    }
  }, [userProfile, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Building2 className="text-blue-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Office Management</h1>
          <p className="text-gray-600">Distributed Application System</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Secure access to Sri Lanka Office Management System
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
