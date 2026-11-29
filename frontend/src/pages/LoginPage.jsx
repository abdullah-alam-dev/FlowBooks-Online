import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Building, AlertCircle } from 'lucide-react';
import axios from 'axios';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/login`,
        formData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      if (response.data.success) {
        console.log('Login successful:', response.data);
        
        if (response.data.data.token) {
          localStorage.setItem('auth_token', response.data.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        
        navigate('/admin');
      } else {
        setError(response.data.error || 'Login failed. Please try again.');
      }

    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response) {
        const serverError = error.response.data;
        if (error.response.status === 401) {
          setError('Invalid email or password. Please try again.');
        } else {
          setError(serverError.error || `Login failed: ${error.response.status}`);
        }
      } else if (error.request) {
        setError('Unable to connect to server. Please check your internet connection.');
      } else if (error.code === 'ECONNABORTED') {
        setError('Request timeout. Please try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors = [];
    if (!formData.email) {
      errors.push('Email is required');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.push('Email is invalid');
    }
    if (!formData.password) {
      errors.push('Password is required');
    }
    return errors;
  };

  const enhancedHandleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors[0]);
      return;
    }
    await handleSubmit(e);
  };

  const fillDemoCredentials = () => {
    setFormData({
      email: 'demo@flowbooks.com',
      password: 'demo123'
    });
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-montserrat flex items-center justify-center">
      <div className="w-full max-w-8xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-none shadow-xl overflow-hidden min-h-[641px] max-h-[700px]">
          
          {/* Left Side - Background Image with Content - Hidden on small/tablet screens */}
          <div 
            className="hidden lg:block lg:col-span-7 relative bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'linear-gradient(rgba(59, 130, 246, 0.8), rgba(79, 70, 229, 0.8)), url("https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1911&q=80")'
            }}
          >
            <div className="absolute inset-0 bg-black/10"></div>
            
            <div className="relative z-10 h-full flex flex-col justify-between p-6 text-white">
              {/* Top Content */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <Building className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">FlowBooks Online</h1>
                  </div>
                </div>
                
                <div className="max-w-4xl">
                  <h2 className="text-4xl font-bold mb-3 leading-tight">
                    Transform Your Business Financial Management
                  </h2>
                  <p className="text-lg text-blue-100 leading-relaxed">
                    Join thousands of successful businesses using FlowBooks to streamline accounting, 
                    automate invoicing, and make data-driven financial decisions with confidence.
                  </p>
                </div>
              </div>

              {/* Features Grid */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold">✓</span>
                  </div>
                  <span className="text-blue-100 text-sm">Real-time Analytics</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold">✓</span>
                  </div>
                  <span className="text-blue-100 text-sm">Smart Invoicing</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold">✓</span>
                  </div>
                  <span className="text-blue-100 text-sm">Tax Ready</span>
                </div>
              </div>

              {/* Bottom Stats */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/20">
                <div className="text-center">
                  <div className="text-xl font-bold">10K+</div>
                  <div className="text-blue-100 text-xs">Businesses Trust Us</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">99.9%</div>
                  <div className="text-blue-100 text-xs">Uptime Reliability</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">24/7</div>
                  <div className="text-blue-100 text-xs">Support Available</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form - Full width on small/tablet, 5 columns on large screens */}
          <div className="col-span-1 lg:col-span-5 flex items-center justify-center p-4 lg:p-4">
            <div className="w-full max-w-sm mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Welcome Back</h2>
                <p className="text-gray-600 text-sm mt-1">Sign in to your account</p>
              </div>

              {/* Demo Credentials Banner */}
              <div className="bg-blue-50 border border-blue-200 rounded-sm p-3 mb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertCircle className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-blue-800 text-sm font-medium">Demo Account</span>
                  </div>
                  <button
                    onClick={fillDemoCredentials}
                    className="text-blue-600 hover:text-blue-700 text-xs font-medium underline cursor-pointer"
                  >
                    Use Demo
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-sm mb-4 flex items-center text-sm">
                  <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={enhancedHandleSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors cursor-text"
                      placeholder="your@company.com"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors cursor-text"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="ml-2 text-gray-700">Remember me</span>
                  </label>
                  <Link 
                    to="/forgot-password" 
                    className="text-blue-700 hover:underline font-medium transition-colors text-sm"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-sm font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Signing In...
                    </>
                  ) : (
                    'Sign In to Account'
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-2 bg-white text-gray-500">New to FlowBooks?</span>
                  </div>
                </div>

                {/* Create Account Link */}
                <div className="text-center">
                  <Link 
                    to="/register" 
                    className="inline-flex items-center justify-center w-full bg-white border border-gray-300 text-gray-700 py-2.5 px-4 rounded-sm font-semibold text-sm hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Create New Account
                  </Link>
                </div>
              </form>

              {/* Additional Links */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-600">
                  By continuing, you agree to our{' '}
                  <a href="#" className="text-blue-700 hover:underline font-medium transition-colors cursor-pointer">
                    Terms
                  </a>{' '}
                  and{' '}
                  <a href="#" className="text-blue-700 hover:underline font-medium transition-colors cursor-pointer">
                    Privacy
                  </a>
                </p>
              </div>

              {/* Support Contact - Show on all screens */}
              <div className="p-3 text-center">
                <p className="text-xs text-gray-700">
                  Need help?{' '}
                  <a href="mailto:support@flowbooks.com" className="text-blue-700 hover:underline font-medium transition-colors cursor-pointer">
                    Contact support
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;