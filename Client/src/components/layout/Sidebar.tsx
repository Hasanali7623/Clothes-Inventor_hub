import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Folder,
  Tag,
  BarChart3,
  FileText,
  Printer,
  TrendingUp,
  Folders,
  Users,
  ShieldCheck,
  LogOut,
  ShoppingCart,
  Boxes,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuGroups = [
  {
    title: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/?tab=analytics' },
    ]
  },
  {
    title: 'Inventory',
    items: [
      { icon: Package,   label: 'Products',        path: '/products' },
      { icon: Folder,    label: 'Categories',       path: '/categories' },
      { icon: Folders,   label: 'Sub Categories',   path: '/sub-categories' },
      { icon: Tag,       label: 'Brands',           path: '/brands' },
      { icon: Boxes,          label: 'Stock Management', path: '/stock'         },
      { icon: AlertTriangle,   label: 'Low Stock Alert',  path: '/low-stock'     },
    ]
  },
  {
    title: 'Sales & Records',
    items: [
      { icon: ShoppingCart, label: 'POS Billing',     path: '/?tab=pos' },
      { icon: FileText,     label: 'Invoices',         path: '/invoices' },
      { icon: Printer,      label: 'Print Barcode',    path: '/barcode' },
      { icon: TrendingUp,   label: 'Reports',          path: '/reports' },
    ]
  },
  {
    title: 'System',
    items: [
      { icon: Users, label: 'Staff Management', path: '/users' },
    ]
  }
];

const Sidebar: React.FC = () => {
  const { logout } = useAuth();

  return (
    <aside
      className="sidebar"
      style={{
        background: 'var(--surface-card)',
        borderRight: '1px solid var(--border)',
        width: '272px',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'none',
        flexShrink: 0,
        transition: 'background 0.3s ease, border-color 0.3s ease',
      }}
    >
      {/* ── Logo area ── */}
      <div style={{
        padding: '1.75rem 1.5rem 1.5rem',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
      }}>
        <div style={{
          width: 44, height: 44,
          borderRadius: 14,
          background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
          boxShadow: '0 8px 16px rgba(99,102,241,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0,
        }}>
          <ShieldCheck size={24} strokeWidth={2.5} />
        </div>
        <div>
          <div style={{
            fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)',
            letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0,
          }}>ClothesInv</div>
          <div style={{
            fontSize: '0.63rem', color: 'var(--text-muted)',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.09em',
            marginTop: 1,
          }}>Pro Enterprise</div>
        </div>

        {/* Live pulse */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5 }}>
          <span className="live-dot" />
          <span style={{ fontSize: '0.6rem', color: 'rgba(16,185,129,0.75)', fontWeight: 600 }}>LIVE</span>
        </div>
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '1rem 0.875rem' }}>
        {menuGroups.map((group, gi) => (
          <div key={gi} style={{ marginBottom: '0.25rem' }}>
            <div style={{
              fontSize: '0.62rem', fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '0.1em',
              padding: '1rem 0.5rem 0.4rem',
              opacity: 0.6,
            }}>{group.title}</div>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {group.items.map((item, idx) => (
                <li key={idx}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => {
                      const currentSearch = window.location.search;
                      const targetSearch = item.path.includes('?') ? item.path.split('?')[1] : '';
                      const isTabMatch = targetSearch ? currentSearch.includes(targetSearch) : !currentSearch;
                      return `nav-link${(isActive && isTabMatch) ? ' nav-link-active' : ''}`;
                    }}
                    style={({ isActive }) => {
                      const currentSearch = window.location.search;
                      const targetSearch = item.path.includes('?') ? item.path.split('?')[1] : '';
                      const isMatch = isActive && (targetSearch ? currentSearch.includes(targetSearch) : !currentSearch);
                      return {
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.6rem 0.875rem',
                        borderRadius: '10px',
                        fontSize: '0.875rem',
                        fontWeight: isMatch ? 600 : 500,
                        textDecoration: 'none',
                        transition: 'all 0.18s ease',
                        color: isMatch ? '#6366f1' : 'var(--text-secondary)',
                        background: isMatch ? 'rgba(99,102,241,0.1)' : 'transparent',
                        border: `1px solid ${isMatch ? 'rgba(99,102,241,0.2)' : 'transparent'}`,
                      };
                    }}
                  >
                    {({ isActive }) => {
                      const currentSearch = window.location.search;
                      const targetSearch = item.path.includes('?') ? item.path.split('?')[1] : '';
                      const isMatch = isActive && (targetSearch ? currentSearch.includes(targetSearch) : !currentSearch);
                      return (
                        <>
                          <item.icon
                            size={18}
                            strokeWidth={isMatch ? 2.5 : 2}
                            style={{
                              color: isMatch ? '#6366f1' : 'var(--text-muted)',
                              flexShrink: 0,
                              transition: 'all 0.18s ease',
                            }}
                          />
                          <span style={{ flex: 1 }}>{item.label}</span>
                          {isMatch && (
                            <div style={{
                              width: 6, height: 6, borderRadius: '50%',
                              background: '#6366f1',
                              boxShadow: '0 0 6px rgba(99,102,241,0.6)',
                            }} />
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Divider + User ── */}
      <div style={{
        padding: '1rem 0.875rem 1.25rem',
        borderTop: '1px solid var(--border)',
      }}>
        {/* User badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.875rem',
          padding: '0.875rem',
          background: 'var(--surface)',
          borderRadius: 14,
          marginBottom: '1rem',
          border: '1px solid var(--border)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0,
            boxShadow: '0 4px 10px rgba(99,102,241,0.2)',
          }}>A</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>Admin User</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>admin@clothesinv.com</div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="sidebar-logout-btn"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 0.875rem',
            background: '#fff1f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            color: '#e11d48',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = '#ffe4e6';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = '#fff1f2';
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;