import React, { useState, useEffect } from 'react';
import { Search, AlertTriangle, Package, Filter } from 'lucide-react';
import productService from '../functions/product';
import BrandService from '../functions/brand';
import CategoryService from '../functions/category';
import { Product, Brand, Category } from '../types';

const LowStock: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'stock'|'name'>('stock');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [p, c, b] = await Promise.all([productService.getAllProducts(), CategoryService.getAllCategories(), BrandService.getAllBrand()]);
      setProducts(p); setCategories(c); setBrands(b);
    } catch {}
  };

  const getCategoryName = (id: string) => (categories||[]).find((c:any)=>c.id===id)?.name||'Unknown';
  const getBrandName = (id: string) => (brands||[]).find((b:any)=>b.id===id)?.name||'Unknown';

  const lowStockItems = products.flatMap(product =>
    product.variants.filter(v => v.stock_qty > 0 && v.stock_qty <= 10).map(v => ({
      productId: product.id, productName: product.name,
      categoryId: product.categoryId, categoryName: getCategoryName(product.categoryId),
      brandId: product.brandId, brandName: getBrandName(product.brandId),
      variantId: v.id, size: v.size, color: v.color,
      price: v.price, stock: v.stock_qty, barcode: v.barcode,
    }))
  );

  const outOfStockItems = products.flatMap(product =>
    product.variants.filter(v => v.stock_qty === 0).map(v => ({
      productId: product.id, productName: product.name,
      categoryId: product.categoryId, categoryName: getCategoryName(product.categoryId),
      brandId: product.brandId, brandName: getBrandName(product.brandId),
      variantId: v.id, size: v.size, color: v.color,
      price: v.price, stock: v.stock_qty, barcode: v.barcode,
    }))
  );

  const allItems = [...outOfStockItems, ...lowStockItems];

  const filteredItems = allItems.filter(item => {
    const ms = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.size.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.color.toLowerCase().includes(searchTerm.toLowerCase());
    const mc = categoryFilter === 'all' || item.categoryId === categoryFilter;
    const mb = brandFilter === 'all' || item.brandId === brandFilter;
    return ms && mc && mb;
  }).sort((a, b) => sortBy === 'stock' ? a.stock - b.stock : a.productName.localeCompare(b.productName));

  const criticalCount = allItems.filter(i => i.stock <= 3).length;
  const veryLowCount = allItems.filter(i => i.stock > 3 && i.stock <= 5).length;
  const lowCount = allItems.filter(i => i.stock > 5 && i.stock <= 10).length;
  const outCount = outOfStockItems.length;

  const getStockBadge = (stock: number) => {
    if (stock === 0) return { label: 'Out of Stock', cls: 'error' };
    if (stock <= 3) return { label: 'Critical', cls: 'error' };
    if (stock <= 5) return { label: 'Very Low', cls: 'warning' };
    return { label: 'Low Stock', cls: 'warning' };
  };

  const getStockBarColor = (stock: number) => stock === 0 ? '#ef4444' : stock <= 3 ? '#ef4444' : stock <= 5 ? '#f59e0b' : '#f59e0b';

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        {/* Header */}
        <div className="prem-header fade-in-up" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #9f1239 100%)', boxShadow: '0 8px 32px rgba(220,38,38,0.28)' }}>
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" style={{ background: '#fca5a5', boxShadow: '0 0 6px #fca5a5' }} />Inventory Alerts</div>
            <h1 className="prem-header-title">Low Stock Alert</h1>
            <p className="prem-header-sub">Monitor products with critically low inventory levels</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{outCount}</div><div className="prem-stat-chip-label">Out of Stock</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{criticalCount}</div><div className="prem-stat-chip-label">Critical</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allItems.length}</div><div className="prem-stat-chip-label">Total Alerts</div></div>
          </div>
        </div>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }} className="fade-in-up" >
          {[
            { label: 'Out of Stock', count: outCount, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
            { label: 'Critical ≤3', count: criticalCount, color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
            { label: 'Very Low 4-5', count: veryLowCount, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
            { label: 'Low 6-10', count: lowCount, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
          ].map((card, i) => (
            <div key={i} style={{ background: 'var(--surface-card)', border: `1px solid var(--border)`, borderRadius: '16px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, flexShrink: 0 }}>
                <AlertTriangle size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: card.color, lineHeight: 1 }}>{card.count}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '3px' }}>{card.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="prem-controls fade-in-up">
          <div className="prem-search">
            <Search className="prem-search-icon" size={16} />
            <input placeholder="Search products, categories, brands…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <select className="prem-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="prem-select" value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
            <option value="all">All Brands</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select className="prem-select" value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
            <option value="stock">Sort: Stock Level</option>
            <option value="name">Sort: Name</option>
          </select>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{filteredItems.length} items</span>
        </div>

        {/* Table */}
        <div className="prem-table-card fade-in-up">
          <table className="prem-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Brand</th><th>Variant</th><th>Stock</th><th>Level</th><th>Price</th></tr>
            </thead>
            <tbody>
              {filteredItems.map(item => {
                const badge = getStockBadge(item.stock);
                const barColor = getStockBarColor(item.stock);
                return (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="prem-icon red"><Package size={16} /></div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{item.productName}</div>
                          {item.barcode && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{item.barcode}</div>}
                        </div>
                      </div>
                    </td>
                    <td><span className="prem-badge info">{item.categoryName}</span></td>
                    <td><span className="prem-badge neutral">{item.brandName}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <span className="prem-badge info">{item.size}</span>
                        <span className="prem-badge neutral">{item.color}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ fontWeight: 800, fontSize: '1.1rem', color: barColor }}>{item.stock}</div>
                        <div style={{ width: '60px', height: '4px', borderRadius: '2px', background: 'var(--border)', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, (item.stock / 10) * 100)}%`, height: '100%', background: barColor, borderRadius: '2px' }} />
                        </div>
                      </div>
                    </td>
                    <td><span className={`prem-badge ${badge.cls}`}><AlertTriangle size={10} />{badge.label}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{item.price.toLocaleString()}</td>
                  </tr>
                );
              })}
              {filteredItems.length === 0 && (
                <tr><td colSpan={7}>
                  <div className="prem-empty"><Package size={40} /><p>No low stock items</p><span>All products have sufficient inventory</span></div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LowStock;
