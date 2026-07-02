import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, Phone, Lock, ArrowRight, ShieldCheck, Package, 
  TrendingUp, AlertTriangle, Cloud, Eye, EyeOff, 
  Github, Chrome
} from 'lucide-react';

const Register: React.FC = () => {
  const { register, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    name: '', phone: '', password: '', confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsLoading(true);
    try {
      const success = await register(formData.name, formData.phone, formData.password);
      if (!success) setError('Failed to register. Phone number might already exist.');
    } catch (err) {
      setError('An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-[1100px] h-auto md:h-[720px] bg-white rounded-[2rem] shadow-2xl shadow-indigo-500/10 flex flex-col md:flex-row overflow-hidden relative z-10 border border-slate-100">
        
        {/* Left Side: Form */}
        <div className="w-full md:w-1/2 p-8 md:p-14 flex flex-col overflow-y-auto">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <ShieldCheck size={26} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">ClothesInv</h2>
              <p className="text-xs text-slate-500 font-medium tracking-wide">INVENTORY INTELLIGENCE</p>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Us!</span>
            </h1>
            <p className="text-slate-500 text-sm">Create your admin account to start managing your boutique.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50/80 backdrop-blur-sm border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-3 shadow-sm">
              <AlertTriangle size={18} className="text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <User size={18} />
              </div>
              <input
                type="text"
                name="name"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Phone size={18} />
              </div>
              <input
                type="tel"
                name="phone"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="w-full pl-11 pr-12 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                className="w-full pl-11 pr-12 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="mt-2 w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
              {!isLoading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Or continue with</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          <div className="flex justify-center gap-4 mb-6">
            <button className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:-translate-y-1 hover:shadow-md transition-all">
              <Chrome size={22} className="text-rose-500" />
            </button>
            <button className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:-translate-y-1 hover:shadow-md transition-all text-blue-600">
              <svg width="22" height="22" viewBox="0 0 23 23" fill="currentColor">
                <path d="M0 0h11.1v11.1H0zM11.9 0H23v11.1H11.9zM0 11.9h11.1V23H0zM11.9 11.9H23V23H11.9z" />
              </svg>
            </button>
            <button className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 hover:-translate-y-1 hover:shadow-md transition-all">
              <Github size={22} className="text-slate-800" />
            </button>
          </div>

          <div className="mt-auto text-center text-sm font-medium text-slate-500">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Sign in</Link>
          </div>
        </div>

        {/* Right Side: Illustration & Stats */}
        <div className="hidden md:flex w-1/2 relative bg-slate-900 p-10 flex-col overflow-hidden">
          {/* Abstract dark mode background gradients */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 z-0"></div>
          <div className="absolute top-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full bg-indigo-600/20 blur-[100px] z-0"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[100px] z-0"></div>
          
          <div className="relative z-10 flex flex-col h-full">
            {/* Glass Card Top */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl mb-auto transform hover:scale-[1.02] transition-transform duration-500">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <TrendingUp size={18} className="text-indigo-400" />
                  Inventory Overview
                </h3>
                <span className="text-xs font-medium bg-white/10 text-white px-3 py-1 rounded-full">This Month</span>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center mb-3">
                    <Package size={16} className="text-indigo-400" />
                  </div>
                  <span className="block text-xl font-bold text-white mb-1">2,458</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Items</span>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-3">
                    <TrendingUp size={16} className="text-emerald-400" />
                  </div>
                  <span className="block text-xl font-bold text-white mb-1">1,897</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">In Stock</span>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center mb-3">
                    <AlertTriangle size={16} className="text-rose-400" />
                  </div>
                  <span className="block text-xl font-bold text-white mb-1">156</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Low Stock</span>
                </div>
              </div>
            </div>

            {/* Floating Alert */}
            <div className="absolute right-0 top-[45%] w-64 bg-slate-800/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl flex items-start gap-3 animate-[bounce_3s_infinite] shadow-indigo-500/10">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={18} className="text-amber-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Low Stock Alert</h4>
                <p className="text-xs text-slate-300 mt-0.5">Premium Hoodie - Blue (M)</p>
                <p className="text-[10px] text-amber-400 font-semibold mt-1">Only 5 items left!</p>
              </div>
            </div>

            {/* Bottom Features */}
            <div className="grid grid-cols-4 gap-4 mt-auto">
              {[
                { icon: Package, title: 'Real-time', sub: 'Tracking' },
                { icon: TrendingUp, title: 'Smart', sub: 'Analytics' },
                { icon: AlertTriangle, title: 'Low Stock', sub: 'Alerts' },
                { icon: Cloud, title: 'Cloud', sub: 'Backup' },
              ].map((feature, idx) => (
                <div key={idx} className="flex flex-col items-center text-center group">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-2 group-hover:bg-white/10 group-hover:scale-110 transition-all duration-300">
                    <feature.icon size={20} className="text-indigo-300" />
                  </div>
                  <span className="text-xs font-semibold text-white">{feature.title}</span>
                  <span className="text-[10px] text-slate-400">{feature.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;