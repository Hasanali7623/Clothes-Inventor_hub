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
    <div className="reports-container min-h-screen">
      <div className="p-4 md:p-6 lg:p-8 space-y-6">
        <div className="page-header" style={{background:'linear-gradient(135deg, #1e40af 60%, #1e3a8a 100%)', color:'#fff', borderRadius:'18px', padding:'2.5rem 2rem 1.5rem 2rem', boxShadow:'0 4px 24px rgba(30,64,175,0.10)', marginBottom:'2rem', display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'2em'}}>
          <div className="page-title flex items-center gap-4" style={{minWidth:260}}>
            <div className="page-icon bg-white bg-opacity-20 backdrop-blur-sm p-3 rounded-xl">
              <BarChart3 className="text-white" size={24} />
            </div>
            <div>
              <h1 className="saas-page-header-title">Reports & Analytics</h1>
              <p className="saas-page-header-sub">Comprehensive overview of your inventory and sales data</p>
            </div>
          </div>
          <div className="reports-controls" style={{display:'flex', flexWrap:'wrap', alignItems:'center', gap:'1em', marginLeft:'auto'}}>
            <div className="date-range-picker">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="period-selector bg-white bg-opacity-90 backdrop-blur-sm border-0 text-gray-800"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="1y">Last Year</option>
              </select>
            </div>
            <div className="header-actions">
              <button
                onClick={() => exportToCSV(reportData.invoices, 'invoices-report')}
                className="export-button flex items-center gap-2 bg-white bg-opacity-20 backdrop-blur-sm border border-white border-opacity-30 text-white hover:bg-white hover:bg-opacity-30"
              >
                <Download size={16} />
                Export Report
              </button>
            </div>
          </div>
        </div>

        <div className="saas-stats-grid">
          <div className="saas-stat-card blue">
              <div className="saas-stat-icon">
                <Package size={20} />
              </div>
              <div className="saas-stat-label">Total Products</div>
              <div className="saas-stat-value">{totalProducts.toLocaleString()}</div>
              <div className="saas-stat-trend up">+12%</div>
          </div>
          <div className="saas-stat-card green">
              <div className="saas-stat-icon">
                <DollarSign size={20} />
              </div>
              <div className="saas-stat-label">Total Revenue</div>
              <div className="saas-stat-value">₹{totalRevenue.toLocaleString()}</div>
              <div className="saas-stat-trend up">+8%</div>
          </div>
          <div className="saas-stat-card purple">
              <div className="saas-stat-icon">
                <FileText size={20} />
              </div>
              <div className="saas-stat-label">Total Invoices</div>
              <div className="saas-stat-value">{totalInvoices.toLocaleString()}</div>
              <div className="saas-stat-trend up">+15%</div>
          </div>
          <div className="saas-stat-card amber">
              <div className="saas-stat-icon">
                <ShoppingCart size={20} />
              </div>
              <div className="saas-stat-label">Inventory Value</div>
              <div className="saas-stat-value">₹{totalInventoryValue.toLocaleString()}</div>
              <div className="saas-stat-trend up">+5%</div>
          </div>
        </div>

        <div className="reports-charts gap-6">
          <div className="saas-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 className="saas-card-title">Revenue & Sales Trend</h3>
              <TrendingUp size={20} style={{ color: 'var(--brand-500)' }} />
            </div>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 12}}
                    dy={10}
                    tickFormatter={(str) => {
                      const date = new Date(str);
                      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                    }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#2563eb" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="saas-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 className="saas-card-title">Category Distribution</h3>
              <Folder size={20} style={{ color: 'var(--brand-500)' }} />
            </div>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="totalValue" fill="#16a34a" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="chart-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 shadow-lg">
          <div className="chart-header bg-gradient-to-r from-purple-600 to-purple-700 text-white">
            <h3 className="text-lg font-semibold text-white">Brand Performance</h3>
            <div className="chart-controls">
              <Tag size={20} className="text-purple-200" />
            </div>
          </div>
          <div className="chart-container p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {brandStats.map((brand, index) => (
                <div key={index} className="saas-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="saas-stat-icon" style={{ background: 'var(--brand-100)', color: 'var(--brand-600)', marginBottom: 0 }}>
                    <Tag size={16} />
                  </div>
                  <div>
                    <div className="saas-stat-label">{brand.name}</div>
                    <div className="saas-stat-value" style={{ fontSize: '1.1rem', marginBottom: 0 }}>
                      ₹{brand.totalValue.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{brand.productCount} products</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="chart-card bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg">
            <div className="chart-header bg-gradient-to-r from-red-600 to-red-700 text-white">
              <h3 className="text-lg font-semibold text-white">Stock Alerts</h3>
              <div className="chart-controls">
                <AlertTriangle size={20} className="text-red-200" />
              </div>
            </div>
            <div className="chart-container" style={{ padding: '1.5rem' }}>
              <div className="space-y-3">
                <div className="saas-card red" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #ef4444' }}>
                  <div className="saas-stat-icon" style={{ background: '#fee2e2', color: '#ef4444', marginBottom: 0 }}>
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{outOfStockProducts}</div>
                    <div className="saas-stat-label">Out of Stock</div>
                  </div>
                </div>
                <div className="saas-card amber" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #f59e0b' }}>
                  <div className="saas-stat-icon" style={{ background: '#fffbeb', color: '#d97706', marginBottom: 0 }}>
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{lowStockProducts}</div>
                    <div className="saas-stat-label">Low Stock (≤10)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="chart-card bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 shadow-lg">
            <div className="chart-header bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
              <h3 className="text-lg font-semibold text-white">Customer Summary</h3>
              <div className="chart-controls">
                <Users size={20} className="text-indigo-200" />
              </div>
            </div>
            <div className="chart-container p-4 md:p-6">
              <div className="space-y-3">
                <div className="insight-item p-4 bg-white bg-opacity-70 backdrop-blur-sm border-indigo-300 shadow-sm">
                  <div className="insight-icon bg-gradient-to-br from-indigo-500 to-indigo-600 border-0">
                    <Users size={16} className="text-white" />
                  </div>
                  <div className="insight-content">
                    <div className="insight-title text-indigo-800 font-semibold">Total Customers</div>
                    <div className="insight-value text-indigo-900 font-bold text-xl">{totalCustomers}</div>
                  </div>
                </div>
                <div className="insight-item p-4 bg-white bg-opacity-70 backdrop-blur-sm border-indigo-300 shadow-sm">
                  <div className="insight-icon bg-gradient-to-br from-indigo-500 to-indigo-600 border-0">
                    <FileText size={16} className="text-white" />
                  </div>
                  <div className="insight-content">
                    <div className="insight-title text-indigo-800 font-semibold">Active Orders</div>
                    <div className="insight-value text-indigo-900 font-bold text-xl">{totalInvoices}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="saas-table-container">
          <div className="saas-table-header">
            <h3 className="saas-card-title">Recent Invoices</h3>
            <FileText size={18} color="var(--text-muted)" />
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {reportData.invoices.slice(0, 10).map((invoice, index) => (
                <tr key={index}>
                  <td style={{ fontWeight: 700 }}>{invoice.invoiceNumber || `INV-${index + 1}`}</td>
                  <td>{invoice.customerName || 'N/A'}</td>
                  <td style={{ fontWeight: 800 }}>₹{Number(invoice.total || 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${(invoice.status || 'pending') === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                      {invoice.status || 'pending'}
                    </span>
                  </td>
                  <td>{invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showToast && (
        <Toast
          text={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
};

export default Reports; 