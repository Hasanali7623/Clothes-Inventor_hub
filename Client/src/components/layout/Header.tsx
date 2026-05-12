import React, { useState, useRef, useEffect } from "react";
import { Plus, ChevronDown, User, LogOut, Bell, Search, Settings, ShieldCheck, FileText, Package, Tag, Moon, Sun } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { useTheme } from "../../context/ThemeContext";
import { Link, useNavigate } from "react-router-dom";

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { setTriggerAddModal, setTriggerNewInvoice } = useModal();
  const navigate = useNavigate();
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setShowQuickAdd(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Logic for global search can be added here
      // For now, let's navigate to products with search term if applicable
      navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <header className="header" style={{ 
      backgroundColor: 'var(--header-bg)', 
      borderBottom: '1px solid var(--border-soft)', 
      height: '72px', 
      display: 'flex', 
      alignItems: 'center', 
      padding: '0 2rem', 
      position: 'sticky', 
      top: 0, 
      zIndex: 40,
      boxShadow: '0 1px 3px rgba(0,0,0,0.01)',
      transition: 'all 0.3s ease'
    }}>
      <div className="header-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <form onSubmit={handleSearch} className="global-search" style={{ position: 'relative', width: '320px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search anything..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.65rem 1rem 0.65rem 2.5rem', 
                borderRadius: '12px', 
                border: '1px solid var(--border)', 
                backgroundColor: 'var(--surface)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={e => {
                e.currentTarget.style.borderColor = 'var(--brand-500)';
                e.currentTarget.style.backgroundColor = 'var(--surface-card)';
              }}
              onBlur={e => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.backgroundColor = 'var(--surface)';
              }}
            />
          </form>
        </div>

        <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button 
              onClick={toggleTheme}
              style={{ 
                padding: '0.65rem', 
                borderRadius: '10px', 
                border: 'none', 
                background: 'transparent', 
                color: 'var(--text-secondary)', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--border-soft)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button style={{ padding: '0.65rem', borderRadius: '10px', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <Bell size={20} />
            </button>
            <button style={{ padding: '0.65rem', borderRadius: '10px', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <Settings size={20} />
            </button>
          </div>

          <div style={{ height: '24px', width: '1px', backgroundColor: 'var(--border-soft)' }}></div>

          <div className="quick-add-dropdown" ref={quickAddRef} style={{ position: 'relative' }}>
            <button
              className="quick-add-btn"
              onClick={() => setShowQuickAdd(!showQuickAdd)}
              style={{ 
                color: '#fff', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem', 
                padding: '0.65rem 1.25rem', 
                borderRadius: '12px', 
                background: 'linear-gradient(135deg, var(--brand-600) 0%, var(--brand-700) 100%)', 
                border: 'none', 
                cursor: 'pointer', 
                fontWeight: 600, 
                fontSize: '0.875rem', 
                transition: 'all 0.2s ease',
                boxShadow: 'var(--shadow-brand)'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Plus size={18} strokeWidth={2.5} />
              <span>Create</span>
              <ChevronDown size={14} />
            </button>

            {showQuickAdd && (
              <div className="dropdown-menu shadow-lg" style={{ 
                position: 'absolute', 
                top: 'calc(100% + 10px)', 
                right: 0, 
                background: 'var(--surface-card)', 
                borderRadius: '14px', 
                border: '1px solid var(--border)', 
                padding: '0.75rem', 
                minWidth: '200px', 
                zIndex: 100,
                boxShadow: 'var(--shadow-hover)'
              }}>
                <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Actions</div>
                <Link to="/products" style={{ textDecoration: 'none' }}>
                  <button className="dropdown-item" onClick={() => { setTriggerAddModal(true); setShowQuickAdd(false); }} style={{ 
                    width: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem', 
                    padding: '0.75rem', 
                    border: 'none', 
                    background: 'transparent', 
                    textAlign: 'left', 
                    cursor: 'pointer', 
                    color: 'var(--text-primary)', 
                    borderRadius: '10px', 
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Plus size={16} color="var(--brand-600)" />
                    New Product
                  </button>
                </Link>
                <Link to="/" style={{ textDecoration: 'none' }} onClick={() => { setTriggerNewInvoice(true); setShowQuickAdd(false); }}>
                  <button className="dropdown-item" style={{ 
                    width: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem', 
                    padding: '0.75rem', 
                    border: 'none', 
                    background: 'transparent', 
                    textAlign: 'left', 
                    cursor: 'pointer', 
                    color: 'var(--text-primary)', 
                    borderRadius: '10px', 
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <FileText size={16} color="var(--brand-600)" />
                    Create Invoice
                  </button>
                </Link>
              </div>
            )}
          </div>

          <div className="user-menu" ref={userMenuRef} style={{ position: 'relative' }}>
            <button
              className="user-menu-btn"
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{ 
                color: 'var(--text-primary)', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem', 
                padding: '0.5rem', 
                borderRadius: '14px', 
                background: 'transparent', 
                border: '1px solid var(--border)', 
                cursor: 'pointer', 
                fontWeight: 600, 
                fontSize: '0.875rem', 
                transition: 'all 0.2s' 
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '10px', 
                background: 'linear-gradient(135deg, var(--brand-50) 0%, var(--brand-100) 100%)', 
                color: 'var(--brand-600)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontWeight: 800,
                fontSize: '0.8rem'
              }}>
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div style={{ textAlign: 'left', display: 'none', md: 'block' }}>
                <div style={{ fontSize: '0.8rem', lineHeight: 1 }}>{user?.name || 'Admin'}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>System Administrator</div>
              </div>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            </button>

            {showUserMenu && (
              <div className="dropdown-menu" style={{ 
                position: 'absolute', 
                top: 'calc(100% + 10px)', 
                right: 0, 
                background: 'var(--surface-card)', 
                borderRadius: '14px', 
                border: '1px solid var(--border)', 
                padding: '0.5rem', 
                minWidth: '220px', 
                zIndex: 100,
                boxShadow: 'var(--shadow-hover)'
              }}>
                <div className="dropdown-item-info" style={{ padding: '1rem', borderBottom: '1px solid var(--border-soft)', marginBottom: '0.5rem' }}>
                  <div className="user-info">
                    <div className="user-name" style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{user?.name}</div>
                    <div className="user-phone" style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={12} /> {user?.phone || 'Administrator'}
                    </div>
                  </div>
                </div>
                <button className="dropdown-item" onClick={logout} style={{ 
                  width: '100%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  padding: '0.75rem', 
                  border: 'none', 
                  background: 'transparent', 
                  textAlign: 'left', 
                  cursor: 'pointer', 
                  color: '#ef4444', 
                  borderRadius: '10px', 
                  fontSize: '0.875rem', 
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fef2f2'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
