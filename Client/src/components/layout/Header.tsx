import React, { useState, useRef, useEffect } from "react";
import {
  Plus, ChevronDown, LogOut, Bell, Search, Settings,
  ShieldCheck, FileText, Package, Tag, Moon, Sun,
  X, LayoutDashboard, Folder, Folders, Boxes,
  ShoppingCart, Printer, TrendingUp, Users, AlertTriangle,
  BarChart3, CheckCircle
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { useTheme } from "../../context/ThemeContext";
import { Link, useNavigate } from "react-router-dom";

/* ── All searchable pages ── */
const ALL_PAGES = [
  { label: 'Dashboard',       path: '/',               icon: LayoutDashboard, group: 'Overview'       },
  { label: 'POS / Billing',   path: '/?tab=pos',       icon: ShoppingCart,    group: 'Sales'          },
  { label: 'Products',        path: '/products',       icon: Package,         group: 'Inventory'      },
  { label: 'Categories',      path: '/categories',     icon: Folder,          group: 'Inventory'      },
  { label: 'Sub-Categories',  path: '/sub-categories', icon: Folders,         group: 'Inventory'      },
  { label: 'Brands',          path: '/brands',         icon: Tag,             group: 'Inventory'      },
  { label: 'Stock Management',path: '/stock',          icon: Boxes,           group: 'Inventory'      },
  { label: 'Low Stock Alert', path: '/low-stock',      icon: AlertTriangle,   group: 'Inventory'      },
  { label: 'Invoices',        path: '/invoices',       icon: FileText,        group: 'Sales'          },
  { label: 'Print Barcode',   path: '/barcode',        icon: Printer,         group: 'Sales'          },
  { label: 'Reports',         path: '/reports',        icon: TrendingUp,      group: 'Analytics'      },
  { label: 'Staff / Users',   path: '/users',          icon: Users,           group: 'System'         },
];

/* ── Fake notification data ── */
const NOTIFICATIONS = [
  { id: 1, type: 'warning', title: 'Low Stock Alert', body: '3 products are critically low', time: '2m ago', read: false },
  { id: 2, type: 'success', title: 'Invoice Created', body: 'INV-0042 was created successfully', time: '15m ago', read: false },
  { id: 3, type: 'info',    title: 'System Ready',    body: 'ClothesInv is running normally', time: '1h ago',  read: true  },
];

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showUserMenu, setShowUserMenu]       = useState(false);
  const [showQuickAdd, setShowQuickAdd]       = useState(false);
  const [showNotifs, setShowNotifs]           = useState(false);
  const [showSettings, setShowSettings]       = useState(false);
  const [searchTerm, setSearchTerm]           = useState("");
  const [showSearchDrop, setShowSearchDrop]   = useState(false);
  const [notifications, setNotifications]     = useState(NOTIFICATIONS);
  const { setTriggerAddModal, setTriggerNewInvoice } = useModal();
  const navigate = useNavigate();

  const userMenuRef   = useRef<HTMLDivElement>(null);
  const quickAddRef   = useRef<HTMLDivElement>(null);
  const notifsRef     = useRef<HTMLDivElement>(null);
  const settingsRef   = useRef<HTMLDivElement>(null);
  const searchRef     = useRef<HTMLDivElement>(null);

  /* Close all dropdowns on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current   && !userMenuRef.current.contains(e.target as Node))   setShowUserMenu(false);
      if (quickAddRef.current   && !quickAddRef.current.contains(e.target as Node))   setShowQuickAdd(false);
      if (notifsRef.current     && !notifsRef.current.contains(e.target as Node))     setShowNotifs(false);
      if (settingsRef.current   && !settingsRef.current.contains(e.target as Node))   setShowSettings(false);
      if (searchRef.current     && !searchRef.current.contains(e.target as Node))     setShowSearchDrop(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Search filtering */
  const filteredPages = searchTerm.trim()
    ? ALL_PAGES.filter(p => p.label.toLowerCase().includes(searchTerm.toLowerCase()) || p.group.toLowerCase().includes(searchTerm.toLowerCase()))
    : ALL_PAGES;

  const handleSearchSelect = (path: string) => {
    navigate(path);
    setSearchTerm('');
    setShowSearchDrop(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredPages.length > 0) handleSearchSelect(filteredPages[0].path);
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));

  /* Reusable icon-button style */
  const iconBtnStyle: React.CSSProperties = {
    padding: '0.6rem', borderRadius: '10px', border: 'none',
    background: 'transparent', color: 'var(--text-secondary)',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s', position: 'relative',
  };

  /* Dropdown panel style */
  const dropdownStyle: React.CSSProperties = {
    position: 'absolute', top: 'calc(100% + 12px)', right: 0,
    background: 'var(--surface-card)', borderRadius: '16px',
    border: '1px solid var(--border)', padding: '0.5rem',
    zIndex: 200, boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
    animation: 'fadeInDown 0.15s ease',
  };

  return (
    <header style={{
      backgroundColor: 'var(--header-bg)',
      borderBottom: '1px solid var(--border-soft)',
      height: '68px', display: 'flex', alignItems: 'center',
      padding: '0 1.75rem', position: 'sticky', top: 0, zIndex: 40,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)', transition: 'all 0.3s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '1rem' }}>

        {/* ── Global Search ── */}
        <div ref={searchRef} style={{ position: 'relative', flex: 1, maxWidth: '380px' }}>
          <form onSubmit={handleSearchSubmit}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search pages, features…   ⌘K"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setShowSearchDrop(true); }}
              onFocus={() => setShowSearchDrop(true)}
              style={{
                width: '100%', padding: '0.6rem 2.5rem 0.6rem 2.5rem',
                borderRadius: '12px', border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)', color: 'var(--text-primary)',
                fontSize: '0.875rem', outline: 'none', transition: 'all 0.2s',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
            />
            {searchTerm && (
              <button type="button" onClick={() => { setSearchTerm(''); setShowSearchDrop(false); }}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}>
                <X size={14} />
              </button>
            )}
          </form>

          {/* Search Dropdown */}
          {showSearchDrop && (
            <div style={{ ...dropdownStyle, minWidth: '340px', maxHeight: '420px', overflowY: 'auto', padding: '0.5rem' }}>
              {filteredPages.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No pages found</div>
              ) : (
                (() => {
                  const groups = [...new Set(filteredPages.map(p => p.group))];
                  return groups.map(group => (
                    <div key={group}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.5rem 0.75rem 0.25rem' }}>{group}</div>
                      {filteredPages.filter(p => p.group === group).map(page => (
                        <button key={page.path} onClick={() => handleSearchSelect(page.path)}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.75rem', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500, transition: 'background 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', flexShrink: 0 }}>
                            <page.icon size={15} />
                          </div>
                          {page.label}
                        </button>
                      ))}
                    </div>
                  ));
                })()
              )}
            </div>
          )}
        </div>

        {/* ── Right Actions ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>

          {/* Theme toggle */}
          <button onClick={toggleTheme} style={iconBtnStyle} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border-soft)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Notifications */}
          <div ref={notifsRef} style={{ position: 'relative' }}>
            <button onClick={() => { setShowNotifs(!showNotifs); setShowSettings(false); setShowUserMenu(false); }} style={iconBtnStyle} title="Notifications"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border-soft)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <Bell size={19} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', border: '2px solid var(--header-bg)' }} />
              )}
            </button>
            {showNotifs && (
              <div style={{ ...dropdownStyle, minWidth: '320px', right: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem 0.75rem', borderBottom: '1px solid var(--border-soft)', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Notifications</div>
                  {unreadCount > 0 && <button onClick={markAllRead} style={{ fontSize: '0.72rem', fontWeight: 600, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer' }}>Mark all read</button>}
                </div>
                {notifications.map(n => (
                  <div key={n.id} onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                    style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem', borderRadius: '12px', cursor: 'pointer', background: n.read ? 'transparent' : 'rgba(99,102,241,0.05)', marginBottom: '2px', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = n.read ? 'transparent' : 'rgba(99,102,241,0.05)'}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: n.type === 'warning' ? 'rgba(245,158,11,0.12)' : n.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(99,102,241,0.12)',
                      color: n.type === 'warning' ? '#f59e0b' : n.type === 'success' ? '#10b981' : '#6366f1' }}>
                      {n.type === 'warning' ? <AlertTriangle size={16} /> : n.type === 'success' ? <CheckCircle size={16} /> : <Bell size={16} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: n.read ? 500 : 700, fontSize: '0.8rem', color: 'var(--text-primary)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{n.title}</span>
                        {!n.read && <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#6366f1', flexShrink: 0, marginTop: '4px' }} />}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{n.body}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px', opacity: 0.7 }}>{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div ref={settingsRef} style={{ position: 'relative' }}>
            <button onClick={() => { setShowSettings(!showSettings); setShowNotifs(false); setShowUserMenu(false); }} style={iconBtnStyle} title="Settings"
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border-soft)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <Settings size={19} />
            </button>
            {showSettings && (
              <div style={{ ...dropdownStyle, minWidth: '220px' }}>
                <div style={{ padding: '0.5rem 0.75rem 0.75rem', borderBottom: '1px solid var(--border-soft)', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Settings</div>
                {[
                  { label: 'Dark Mode', action: toggleTheme, right: theme === 'dark' ? '🌙' : '☀️' },
                  { label: 'Staff Management', action: () => { navigate('/users'); setShowSettings(false); }, right: null },
                  { label: 'Reports', action: () => { navigate('/reports'); setShowSettings(false); }, right: null },
                ].map((item, i) => (
                  <button key={i} onClick={item.action} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.65rem 0.75rem', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500, transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                    <span>{item.label}</span>
                    {item.right && <span style={{ fontSize: '1rem' }}>{item.right}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div style={{ height: '24px', width: '1px', background: 'var(--border-soft)', margin: '0 0.5rem' }} />

          {/* Quick Create */}
          <div ref={quickAddRef} style={{ position: 'relative' }}>
            <button onClick={() => { setShowQuickAdd(!showQuickAdd); setShowNotifs(false); setShowSettings(false); setShowUserMenu(false); }}
              style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.1rem', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}>
              <Plus size={17} strokeWidth={2.5} />
              <span>Create</span>
              <ChevronDown size={13} style={{ opacity: 0.7 }} />
            </button>
            {showQuickAdd && (
              <div style={{ ...dropdownStyle, minWidth: '210px' }}>
                <div style={{ padding: '0.4rem 0.75rem 0.5rem', fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Quick Actions</div>
                {[
                  { label: 'New Product',    icon: Package,  action: () => { navigate('/products'); setTriggerAddModal(true); setShowQuickAdd(false); } },
                  { label: 'Create Invoice', icon: FileText, action: () => { navigate('/'); setTriggerNewInvoice(true); setShowQuickAdd(false); } },
                  { label: 'Add Brand',      icon: Tag,      action: () => { navigate('/brands'); setShowQuickAdd(false); } },
                  { label: 'Add Category',   icon: Folder,   action: () => { navigate('/categories'); setShowQuickAdd(false); } },
                  { label: 'Print Barcode',  icon: Printer,  action: () => { navigate('/barcode'); setShowQuickAdd(false); } },
                ].map((item, i) => (
                  <button key={i} onClick={item.action} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.75rem', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500, transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                      <item.icon size={14} />
                    </div>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Menu */}
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            <button onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifs(false); setShowSettings(false); setShowQuickAdd(false); }}
              style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.4rem 0.6rem 0.4rem 0.4rem', borderRadius: '12px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.875rem', transition: 'all 0.2s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem', flexShrink: 0 }}>
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{user?.name || 'Admin'}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 500 }}>Administrator</div>
              </div>
              <ChevronDown size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </button>
            {showUserMenu && (
              <div style={{ ...dropdownStyle, minWidth: '230px' }}>
                <div style={{ padding: '0.875rem', borderBottom: '1px solid var(--border-soft)', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                      {user?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{user?.name || 'Admin User'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldCheck size={11} /> {user?.phone || 'System Administrator'}
                      </div>
                    </div>
                  </div>
                </div>
                <button onClick={() => { navigate('/users'); setShowUserMenu(false); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.75rem', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                  <Users size={15} style={{ color: 'var(--text-muted)' }} /> Staff Management
                </button>
                <button onClick={logout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.75rem', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: '#ef4444', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 600, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fef2f2'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                  <LogOut size={15} /> Sign Out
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
