import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Package, 
  FileText, 
  Users, 
  Tag, 
  Folder,
  DollarSign,
  ShoppingCart,
  AlertTriangle,
  Download,
  Calendar,
  Filter
} from 'lucide-react';
import ProductService from '../functions/product';
import invoiceService from '../functions/invoice';
import CategoryService from '../functions/category';
import BrandService from '../functions/brand';
import SubCategoryService from '../functions/subCategory';
import { Product, Invoice, Category, Brand, SubCategory } from '../types';
import StatCard from '../components/dashboard/StatCard';
import Toast from '../components/common/Toast';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface ReportData {
  products: Product[];
  invoices: Invoice[];
  categories: Category[];
  brands: Brand[];
  subCategories: SubCategory[];
  customers: any[];
  loading: boolean;
  error: string | null;
}

interface SalesData {
  date: string;
  sales: number;
  revenue: number;
}

interface CategoryStats {
  name: string;
  productCount: number;
  totalValue: number;
}

interface BrandStats {
  name: string;
  productCount: number;
  totalValue: number;
}

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData>({
    products: [],
    invoices: [],
    categories: [],
    brands: [],
    subCategories: [],
    customers: [],
    loading: true,
    error: null
  });

  const [selectedPeriod, setSelectedPeriod] = useState<string>('7d');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Calculate statistics
  const totalProducts = reportData.products.length;
  const totalInvoices = reportData.invoices.length;
  const totalCategories = reportData.categories.length;
  const totalBrands = reportData.brands.length;
  const totalCustomers = reportData.customers.length;

  const totalRevenue = reportData.invoices.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0);
  const totalInventoryValue = reportData.products.reduce((sum, product) => {
    return sum + product.variants.reduce((variantSum, variant) => {
      return variantSum + (variant.price * variant.stock_qty);
    }, 0);
  }, 0);

  const lowStockProducts = reportData.products.filter(product =>
    product.variants.some(variant => variant.stock_qty <= 10)
  ).length;

  const outOfStockProducts = reportData.products.filter(product =>
    product.variants.some(variant => variant.stock_qty === 0)
  ).length;

  // Calculate sales data for charts
  const getSalesData = (): SalesData[] => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayInvoices = reportData.invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.createdAt || '').toISOString().split('T')[0];
        return invoiceDate === date;
      });

      return {
        date,
        sales: dayInvoices.length,
        revenue: dayInvoices.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0)
      };
    });
  };

  // Calculate category statistics
  const getCategoryStats = (): CategoryStats[] => {
    return reportData.categories.map(category => {
      const categoryProducts = reportData.products.filter(product => product.categoryId === category.id);
      const totalValue = categoryProducts.reduce((sum, product) => {
        return sum + product.variants.reduce((variantSum, variant) => {
          return variantSum + (variant.price * variant.stock_qty);
        }, 0);
      }, 0);

      return {
        name: category.name,
        productCount: categoryProducts.length,
        totalValue
      };
    });
  };

  // Calculate brand statistics
  const getBrandStats = (): BrandStats[] => {
    return reportData.brands.map(brand => {
      const brandProducts = reportData.products.filter(product => product.brandId === brand.id);
      const totalValue = brandProducts.reduce((sum, product) => {
        return sum + product.variants.reduce((variantSum, variant) => {
          return variantSum + (variant.price * variant.stock_qty);
        }, 0);
      }, 0);

      return {
        name: brand.name,
        productCount: brandProducts.length,
        totalValue
      };
    });
  };

  // Fetch all data
  const fetchReportData = async () => {
    try {
      setReportData(prev => ({ ...prev, loading: true, error: null }));

      const [
        products,
        invoices,
        categories,
        brands,
        subCategories,
        customers
      ] = await Promise.all([
        ProductService.getAllProducts(),
        invoiceService.getAllInvoices(),
        CategoryService.getAllCategories(),
        BrandService.getAllBrand(),
        SubCategoryService.getAllSubCategories(),
        invoiceService.getAllCustomers()
      ]);

      setReportData({
        products,
        invoices,
        categories,
        brands,
        subCategories,
        customers,
        loading: false,
        error: null
      });

      setToastMessage('Reports data loaded successfully');
      setToastType('success');
      setShowToast(true);
    } catch (error: any) {
      setReportData(prev => ({
        ...prev,
        loading: false,
        error: error.message
      }));
      setToastMessage('Failed to load reports data');
      setToastType('error');
      setShowToast(true);
    }
  };

  // Export data to CSV
  const exportToCSV = (data: any[], filename: string) => {
    const csvContent = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  if (reportData.loading) {
    return (
      <div className="reports-container flex items-center justify-center h-screen">
        <div className="loading-animation rounded-full h-16 w-16 border-4 border-white border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (reportData.error) {
    return (
      <div className="reports-container flex items-center justify-center h-screen">
        <div className="error-message">
          <AlertTriangle className="mx-auto mb-4" size={48} />
          <h3 className="text-lg font-semibold mb-2">Error Loading Reports</h3>
          <p>{reportData.error}</p>
          <button 
            onClick={fetchReportData}
            className="mt-4 px-4 py-2 bg-white text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const salesData = getSalesData();
  const categoryStats = getCategoryStats();
  const brandStats = getBrandStats();

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">

        {/* Header */}
        <div className="prem-header fade-in-up">
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" />Analytics</div>
            <h1 className="prem-header-title">Reports &amp; Analytics</h1>
            <p className="prem-header-sub">Comprehensive overview of inventory and sales</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">₹{(totalRevenue/1000).toFixed(0)}k</div><div className="prem-stat-chip-label">Revenue</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{totalInvoices}</div><div className="prem-stat-chip-label">Invoices</div></div>
            <select value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.875rem', cursor: 'pointer' }}>
              <option value="7d" style={{ color: '#000' }}>Last 7 Days</option>
              <option value="30d" style={{ color: '#000' }}>Last 30 Days</option>
              <option value="90d" style={{ color: '#000' }}>Last 90 Days</option>
              <option value="1y" style={{ color: '#000' }}>Last Year</option>
            </select>
            <button onClick={() => exportToCSV(reportData.invoices, 'invoices-report')} className="prem-btn-primary">
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* KPI Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }} className="fade-in-up">
          {[
            { label: 'Total Products', value: totalProducts, icon: Package, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', trend: '+12%' },
            { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: '#10b981', bg: 'rgba(16,185,129,0.1)', trend: '+8%' },
            { label: 'Total Invoices', value: totalInvoices, icon: FileText, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', trend: '+15%' },
            { label: 'Inventory Value', value: `₹${(totalInventoryValue/1000).toFixed(0)}k`, icon: ShoppingCart, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', trend: '+5%' },
            { label: 'Categories', value: totalCategories, icon: Folder, color: '#14b8a6', bg: 'rgba(20,184,166,0.1)', trend: null },
            { label: 'Brands', value: totalBrands, icon: Tag, color: '#ec4899', bg: 'rgba(236,72,153,0.1)', trend: null },
          ].map((card, i) => (
            <div key={i} style={{ background: 'var(--surface-card)', border: '1px solid var(--border)', borderRadius: '18px', padding: '1.25rem', position: 'relative', overflow: 'hidden', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)', e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)', e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.05)')}
            >
              <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', borderRadius: '50%', background: card.bg, filter: 'blur(20px)', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>
                  <card.icon size={20} />
                </div>
                {card.trend && <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px', background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>{card.trend}</span>}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{card.label}</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, letterSpacing: '-0.5px' }}>{card.value}</div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1.25rem' }} className="fade-in-up">
          {/* Revenue Trend */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div><p className="saas-card-title">Revenue &amp; Sales Trend</p><p className="saas-card-sub">Daily performance over selected period</p></div>
              <div className="saas-card-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}><TrendingUp size={18} /></div>
            </div>
            <div className="saas-card-body" style={{ paddingTop: 0 }}>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rptRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-soft)" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} dy={8}
                    tickFormatter={str => { const d = new Date(str); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-card)', color: 'var(--text-primary)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fill="url(#rptRevGrad)" dot={{ fill: '#6366f1', r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Bar Chart */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div><p className="saas-card-title">Category Value</p><p className="saas-card-sub">Inventory value by category</p></div>
              <div className="saas-card-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}><Folder size={18} /></div>
            </div>
            <div className="saas-card-body" style={{ paddingTop: 0 }}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={categoryStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-soft)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-card)', color: 'var(--text-primary)', fontSize: 12 }} formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Value']} />
                  <Bar dataKey="totalValue" fill="#10b981" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Brand Performance + Stock Alerts */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }} className="fade-in-up">
          {/* Brand Cards */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div><p className="saas-card-title">Brand Performance</p><p className="saas-card-sub">Inventory value by brand</p></div>
              <div className="saas-card-icon" style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}><Tag size={18} /></div>
            </div>
            <div className="saas-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.875rem', paddingTop: 0 }}>
              {brandStats.map((brand, i) => (
                <div key={i} style={{ background: 'var(--surface)', borderRadius: '14px', padding: '1rem', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div className="prem-icon purple"><Tag size={16} /></div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)', marginBottom: '3px' }}>{brand.name}</div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: '#8b5cf6' }}>₹{brand.totalValue.toLocaleString()}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>{brand.productCount} products</div>
                  </div>
                </div>
              ))}
              {brandStats.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', gridColumn: '1/-1', textAlign: 'center', padding: '1.5rem' }}>No brand data</div>}
            </div>
          </div>

          {/* Stock Alerts */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div><p className="saas-card-title">Stock Alerts</p><p className="saas-card-sub">Items needing attention</p></div>
              <div className="saas-card-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}><AlertTriangle size={18} /></div>
            </div>
            <div className="saas-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: 0 }}>
              {[
                { label: 'Out of Stock', count: outOfStockProducts, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
                { label: 'Low Stock (≤10)', count: lowStockProducts, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                { label: 'Healthy Stock', count: Math.max(0, totalProducts - outOfStockProducts - lowStockProducts), color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, flexShrink: 0 }}>
                    <AlertTriangle size={17} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '2px' }}>{item.label}</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: item.color, lineHeight: 1 }}>{item.count}</div>
                  </div>
                  <div style={{ width: '40px', height: '4px', borderRadius: '2px', background: 'var(--border)', alignSelf: 'flex-end', overflow: 'hidden' }}>
                    <div style={{ width: `${totalProducts > 0 ? (item.count / totalProducts) * 100 : 0}%`, height: '100%', background: item.color, borderRadius: '2px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="prem-table-card fade-in-up">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>Recent Invoices</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>Last {Math.min(reportData.invoices.length, 10)} transactions</div>
            </div>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
              <FileText size={17} />
            </div>
          </div>
          <table className="prem-table">
            <thead>
              <tr><th>Invoice #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {reportData.invoices.slice(0, 10).map((inv, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 700, color: '#6366f1' }}>{inv.invoiceNumber || `INV-${i + 1}`}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{inv.customerName || 'Walk-in'}</td>
                  <td style={{ fontWeight: 800, color: 'var(--text-primary)' }}>₹{Number(inv.total || 0).toLocaleString()}</td>
                  <td>
                    <span className={`prem-badge ${(inv.status || 'pending') === 'paid' ? 'success' : 'warning'}`}>
                      {inv.status || 'pending'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</td>
                </tr>
              ))}
              {reportData.invoices.length === 0 && (
                <tr><td colSpan={5}><div className="prem-empty"><FileText size={36} /><p>No invoices yet</p><span>Invoices will appear here once sales are recorded</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showToast && <Toast text={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
    </div>
  );
};

export default Reports;

