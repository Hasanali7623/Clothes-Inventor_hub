import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User,
  Phone, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  Cloud,
  Eye,
  EyeOff,
  Github,
  Chrome
} from 'lucide-react';
import '../styles/Auth.css';

const Register: React.FC = () => {
  const { register, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: ''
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
      if (!success) {
        setError('Failed to register. Phone number might already exist.');
      }
    } catch (err) {
      setError('An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-container-new">
        {/* ── Left Side: Form ── */}
        <div className="auth-left">
          <div className="auth-logo">
            <div className="auth-logo-icon">
              <ShieldCheck size={24} strokeWidth={2.5} />
            </div>
            <div className="auth-logo-text">
              <h2>ClothesInv</h2>
              <p>Inventory Intelligence</p>
            </div>
          </div>

          <div className="auth-welcome">
            <h1>Join <span>Us!</span></h1>
            <p>Create your admin account to start managing your boutique.</p>
          </div>

          {error && (
            <div style={{ 
              background: '#fef2f2', 
              color: '#ef4444', 
              padding: '0.75rem 1rem', 
              borderRadius: '12px', 
              fontSize: '0.85rem', 
              marginBottom: '1.5rem',
              border: '1px solid #fee2e2',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form-new">
            <div className="auth-input-wrapper">
              <User className="auth-input-icon" size={18} />
              <input
                type="text"
                name="name"
                className="auth-input-new"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-wrapper">
              <Phone className="auth-input-icon" size={18} />
              <input
                type="tel"
                name="phone"
                className="auth-input-new"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-wrapper">
              <Lock className="auth-input-icon" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="auth-input-new"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-wrapper">
              <Lock className="auth-input-icon" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                className="auth-input-new"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <div 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#94a3b8' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </div>
            </div>

            <button type="submit" className="auth-btn-primary" disabled={isLoading} style={{ marginTop: '0.5rem' }}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <div className="auth-social">
            <button className="social-btn"><Chrome size={20} color="#EA4335" /></button>
            <button className="social-btn" style={{ color: '#0078D4' }}>
              <svg width="20" height="20" viewBox="0 0 23 23" fill="currentColor">
                <path d="M0 0h11.1v11.1H0zM11.9 0H23v11.1H11.9zM0 11.9h11.1V23H0zM11.9 11.9H23V23H11.9z" />
              </svg>
            </button>
            <button className="social-btn"><Github size={20} color="#181717" /></button>
          </div>

          <div className="auth-footer-new">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>

        {/* ── Right Side: Illustration ── */}
        <div className="auth-right" style={{ backgroundImage: `url('/src/assets/images/auth-bg.png')`, backgroundSize: 'cover' }}>
          <div className="auth-right-content">
            <div className="glass-card inventory-overview">
              <div className="overview-header">
                <h3>Inventory Overview</h3>
                <span className="period-badge">This Month</span>
              </div>
              <div className="overview-stats">
                <div className="mini-stat">
                  <div className="mini-stat-icon" style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8' }}>
                    <Package size={14} />
                  </div>
                  <span className="mini-stat-val">2,458</span>
                  <span className="mini-stat-label">Total Items</span>
                  <div className="mini-stat-trend">↑ 12.5%</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}>
                    <TrendingUp size={14} />
                  </div>
                  <span className="mini-stat-val">1,897</span>
                  <span className="mini-stat-label">In Stock</span>
                  <div className="mini-stat-trend">↑ 8.3%</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-icon" style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8' }}>
                    <ArrowRight size={14} />
                  </div>
                  <span className="mini-stat-val">156</span>
                  <span className="mini-stat-label">Low Stock</span>
                  <div className="mini-stat-trend" style={{ color: '#f87171' }}>↓ 3.1%</div>
                </div>
              </div>
            </div>

            <div className="low-stock-alert">
              <div className="alert-icon-box">
                <AlertTriangle size={18} />
              </div>
              <div className="alert-text">
                <h4>Low Stock Alert</h4>
                <p>Hoodie - Blue (M)</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.55rem' }}>Only 5 items left in stock!</p>
              </div>
            </div>

            <div className="feature-bar">
              <div className="feature-item">
                <div className="feature-icon"><Package size={16} /></div>
                <span>Real-time</span>
                <p>Tracking</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon"><TrendingUp size={16} /></div>
                <span>Smart</span>
                <p>Analytics</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon"><AlertTriangle size={16} /></div>
                <span>Low Stock</span>
                <p>Alerts</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon"><Cloud size={16} /></div>
                <span>Cloud</span>
                <p>Backup</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;