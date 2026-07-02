import React, { useEffect, useState } from 'react';
import { Search, Printer, Package, CheckSquare, Square } from 'lucide-react';
import Button from '../components/common/Button';
import { generateBarcodeDataURL, printBarcode } from '../utils/barcode';
import ProductService from '../functions/product';

const Barcode: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [variants, setVariants] = useState<any[]>([]);

  useEffect(() => {
    ProductService.getAllVariants().then(r => setVariants(r || [])).catch(() => {});
  }, []);

  const categories = [...new Map(variants.filter(v => v?.product?.category?.name).map(v => [v.product.category.name, v.product.category])).values()];
  const brands = [...new Map(variants.filter(v => v?.product?.brand?.name).map(v => [v.product.brand.name, v.product.brand])).values()];

  const filteredItems = variants.filter(item => {
    if (!item?.product) return false;
    const ms = (item.product.name?.toLowerCase()||'').includes(searchTerm.toLowerCase()) ||
      (item.product.category?.name?.toLowerCase()||'').includes(searchTerm.toLowerCase()) ||
      (item.product.brand?.name?.toLowerCase()||'').includes(searchTerm.toLowerCase()) ||
      (item?.size?.toLowerCase()||'').includes(searchTerm.toLowerCase()) ||
      (item?.color?.toLowerCase()||'').includes(searchTerm.toLowerCase()) ||
      (item?.barcode||'').includes(searchTerm);
    const mc = categoryFilter === 'all' || item.product.category?.name === categoryFilter;
    const mb = brandFilter === 'all' || item.product.brand?.name === brandFilter;
    return ms && mc && mb;
  });

  const handleSelectItem = (key: string) => {
    const s = new Set(selectedItems);
    s.has(key) ? s.delete(key) : s.add(key);
    setSelectedItems(s);
  };

  const allSelected = filteredItems.length > 0 && filteredItems.every(i => selectedItems.has(`${i.productId}-${i.id}`));

  const handleToggleSelectAll = () => {
    if (allSelected) setSelectedItems(new Set());
    else setSelectedItems(new Set(filteredItems.map(i => `${i.productId}-${i.id}`)));
  };

  const handlePrintSelected = () => {
    const data = filteredItems.filter(i => selectedItems.has(`${i.productId}-${i.id}`));
    if (!data.length) { alert('Please select items to print'); return; }
    const w = window.open('', '_blank');
    if (!w) return;
    const labelsHtml = data.map(item => {
      const barcodeDataURL = generateBarcodeDataURL(item.barcode || '');
      return `<div class="label"><div class="shop-name">CLOTHING STORE</div><div class="product-name">${item.product?.name||'Unknown'}</div><div class="product-variant">${item.size||'N/A'} • ${item.color||'N/A'}</div><div class="price">₹${(item.price||0).toLocaleString()}</div><img src="${barcodeDataURL}" alt="Barcode" class="barcode-img"/></div>`;
    }).join('');
    w.document.write(`<!DOCTYPE html><html><head><title>Barcode Labels</title><style>body{margin:0;padding:20px;font-family:Arial,sans-serif}.labels-container{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;max-width:800px}.label{border:2px solid #000;padding:15px;text-align:center;width:220px;background:white;page-break-inside:avoid}.shop-name{font-weight:bold;font-size:12px;margin-bottom:8px}.product-name{font-size:11px;margin-bottom:4px;font-weight:600}.product-variant{font-size:9px;margin-bottom:8px;color:#666}.price{font-size:14px;font-weight:bold;margin-bottom:8px}.barcode-img{margin:8px 0;max-width:100%}@media print{body{margin:0;padding:10px}.labels-container{gap:10px}}</style></head><body><div class="labels-container">${labelsHtml}</div><script>window.onload=function(){window.print();window.onafterprint=function(){window.close();};};</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        {/* Header */}
        <div className="prem-header fade-in-up" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 100%)', boxShadow: '0 8px 32px rgba(29,78,216,0.28)' }}>
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" />Label Printing</div>
            <h1 className="prem-header-title">Barcode Labels</h1>
            <p className="prem-header-sub">Generate and print product barcode labels</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{variants.length}</div><div className="prem-stat-chip-label">Total Variants</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{selectedItems.size}</div><div className="prem-stat-chip-label">Selected</div></div>
            <button className="prem-btn-primary" onClick={handlePrintSelected} style={{ opacity: selectedItems.size === 0 ? 0.5 : 1 }}>
              <Printer size={16} /> Print ({selectedItems.size})
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="prem-controls fade-in-up">
          <div className="prem-search">
            <Search className="prem-search-icon" size={16} />
            <input placeholder="Search products, barcode, size, color…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <select className="prem-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c: any) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
          <select className="prem-select" value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
            <option value="all">All Brands</option>
            {brands.map((b: any) => <option key={b.name} value={b.name}>{b.name}</option>)}
          </select>
          <button onClick={handleToggleSelectAll} disabled={filteredItems.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            {allSelected ? <CheckSquare size={15} color="#6366f1" /> : <Square size={15} />}
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {selectedItems.size}/{filteredItems.length} selected
          </span>
        </div>

        {/* Barcode Card Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }} className="fade-in-up">
          {filteredItems.map(item => {
            const key = `${item.productId}-${item.id}`;
            const isSelected = selectedItems.has(key);
            const barcodeDataURL = generateBarcodeDataURL(item.barcode || '');
            if (!item.product) return null;
            return (
              <div key={key} onClick={() => handleSelectItem(key)} style={{
                background: 'var(--surface-card)',
                border: isSelected ? '2px solid #6366f1' : '1px solid var(--border)',
                borderRadius: '18px', padding: '1.25rem', cursor: 'pointer',
                transition: 'all 0.2s ease', position: 'relative', overflow: 'hidden',
                boxShadow: isSelected ? '0 0 0 3px rgba(99,102,241,0.15)' : '0 1px 4px rgba(0,0,0,0.05)'
              }}>
                {/* Selection dot */}
                <div style={{ position: 'absolute', top: '12px', right: '12px', width: '22px', height: '22px', borderRadius: '50%', background: isSelected ? '#6366f1' : 'var(--surface)', border: isSelected ? '2px solid #6366f1' : '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                  {isSelected && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff' }} />}
                </div>

                {/* Product info */}
                <div style={{ marginBottom: '0.875rem', paddingRight: '1.5rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '4px' }}>
                    {item.product.name || 'Unknown Product'}
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span className="prem-badge info">{item.size || 'N/A'}</span>
                    <span className="prem-badge neutral">{item.color || 'N/A'}</span>
                    {item.product.category?.name && <span className="prem-badge neutral">{item.product.category.name}</span>}
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: '#6366f1' }}>₹{(item.price || 0).toLocaleString()}</div>
                </div>

                {/* Barcode preview */}
                <div style={{ background: '#fff', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', marginBottom: '0.875rem', border: '1px solid var(--border-soft)' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#000', letterSpacing: '0.1em', marginBottom: '4px' }}>CLOTHING STORE</div>
                  <div style={{ fontSize: '0.7rem', color: '#333', marginBottom: '4px' }}>{item.product.name}</div>
                  <img src={barcodeDataURL} alt="Barcode" style={{ maxWidth: '100%', height: '40px', objectFit: 'contain' }} />
                  {item.barcode && <div style={{ fontSize: '0.65rem', color: '#666', marginTop: '2px', fontFamily: 'monospace' }}>{item.barcode}</div>}
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Stock: {item.stock_qty || 0}</span>
                  <button onClick={e => { e.stopPropagation(); printBarcode(item.barcode || '', `${item.product.name||'Unknown'} (${item.size||'N/A'} • ${item.color||'N/A'})`, item.price||0); }} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, transition: 'all 0.15s' }}>
                    <Printer size={13} /> Print
                  </button>
                </div>
              </div>
            );
          })}
          {filteredItems.length === 0 && (
            <div style={{ gridColumn: '1/-1' }}>
              <div className="prem-empty"><Package size={40} /><p>No products found</p><span>Try adjusting your search or filter</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Barcode;
