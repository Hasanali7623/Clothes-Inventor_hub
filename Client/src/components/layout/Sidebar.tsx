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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuGroups = [
  {
    title: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    ]
  },
  {
    title: 'Inventory',
    items: [
      { icon: Package,   label: 'Products',        path: '/products' },
      { icon: Folder,    label: 'Categories',       path: '/categories' },
      { icon: Folders,   label: 'Sub Categories',   path: '/sub-categories' },
      { icon: Tag,       label: 'Brands',           path: '/brands' },
      { icon: Boxes,     label: 'Stock Management', path: '/stock' },
    ]
  },
  {
    title: 'Sales & Records',
    items: [
      { icon: ShoppingCart, label: 'POS Billing',     path: '/' },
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
        backgroundColor: '#0f172a',
        borderRight: 'none',
        width: '268px',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '4px 0 30px rgba(0,0,0,0.2)',
        flexShrink: 0,
      }}
    >
      {/* ── Logo area ── */}
      <div style={{
        padding: '1.75rem 1.5rem 1.5rem',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
      }}>
        <div style={{
          width: 42, height: 42,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
          boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
          flexShrink: 0,
        }}>
          <ShieldCheck size={22} strokeWidth={2.5} />
        </div>
        <div>
          <div style={{
            fontSize: '1.1rem', fontWeight: 800, color: '#fff',
            letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0,
          }}>ClothesInv</div>
          <div style={{
            fontSize: '0.63rem', color: 'rgba(148,163,184,0.65)',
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
              color: 'rgba(148,163,184,0.45)',
              textTransform: 'uppercase', letterSpacing: '0.1em',
              padding: '1rem 0.5rem 0.4rem',
            }}>{group.title}</div>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {group.items.map((item, idx) => (
                <li key={idx}>
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.6rem 0.875rem',
                      borderRadius: '10px',
                      fontSize: '0.875rem',
                      fontWeight: isActive ? 600 : 500,
                      textDecoration: 'none',
                      transition: 'all 0.18s ease',
                      color: isActive ? '#fff' : 'rgba(148,163,184,0.85)',
                      background: isActive ? 'rgba(99,102,241,0.2)' : 'transparent',
                      border: `1px solid ${isActive ? 'rgba(99,102,241,0.35)' : 'transparent'}`,
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={17}
                          style={{
                            color: isActive ? '#818cf8' : 'rgba(148,163,184,0.6)',
                            flexShrink: 0,
                            transition: 'color 0.18s ease',
                          }}
                        />
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {isActive && (
                          <div style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: '#6366f1',
                            boxShadow: '0 0 6px rgba(99,102,241,0.6)',
                          }} />
                        )}
                      </>
                    )}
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
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}>
        {/* User badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.625rem 0.875rem',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 10,
          marginBottom: '0.625rem',
          border: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
          }}>A</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>Admin User</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(148,163,184,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>admin@clothesinv.com</div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="sidebar-logout-btn"
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.18)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
            e.currentTarget.style.transform = 'translateY(0)';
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