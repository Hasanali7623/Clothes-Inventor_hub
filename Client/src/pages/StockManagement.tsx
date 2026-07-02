import React, { useEffect, useState } from "react";
import { Search, Edit, BarChart3, AlertTriangle, Package } from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Alert from "../components/common/Alert";
import { Product, Category, Brand } from "../types";
import productService from "../functions/product";
import BrandService from "../functions/brand";
import CategoryService from "../functions/category";

const StockManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState<"all"|"low"|"out">("all");
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [newStock, setNewStock] = useState("");
  const [alert, setAlert] = useState<{type:"success"|"error";message:string}|null>(null);

  useEffect(() => { loadData(); }, []);
  useEffect(() => { if(alert){const t=setTimeout(()=>setAlert(null),3000);return()=>clearTimeout(t);} },[alert]);

  const loadData = async () => {
    try {
      const [p, c, b] = await Promise.all([productService.getAllProducts(), CategoryService.getAllCategories(), BrandService.getAllBrand()]);
      setProducts(p); setCategories(c); setBrands(b);
    } catch {}
  };

  const getCategoryName = (id:string) => (categories||[]).find((c:any)=>c.id===id)?.name||'Unknown';
  const getBrandName = (id:string) => (brands||[]).find((b:any)=>b.id===id)?.name||'Unknown';

  const stockItems = products.flatMap(product =>
    product.variants.map(variant => ({
      productId: product.id, productName: product.name,
      categoryName: getCategoryName(product.categoryId), brandName: getBrandName(product.brandId),
      variantId: variant.id!, size: variant.size, color: variant.color,
      price: variant.price, stock: variant.stock_qty, barcode: variant.barcode||"",
    }))
  );

  const filteredItems = stockItems.filter(item => {
    const ms = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.size.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.barcode.includes(searchTerm);
    const mf = stockFilter==="all"||(stockFilter==="low"&&item.stock>0&&item.stock<=10)||(stockFilter==="out"&&item.stock===0);
    return ms&&mf;
  });

  const handleUpdateStock = async (variantId:string, stock:number) => {
    try {
      const variant = products.flatMap(p=>p.variants).find(v=>v.id===variantId);
      if (!variant) { setAlert({type:"error",message:"Variant not found"}); return; }
      const result = await productService.updateVariant(variantId, {...variant, stock_qty:stock});
      if (result.success) { setAlert({type:"success",message:"Stock updated!"}); loadData(); setIsUpdateModalOpen(false); setSelectedVariant(null); setNewStock(""); }
      else setAlert({type:"error",message:result.message});
    } catch { setAlert({type:"error",message:"Failed to update stock."}); }
  };

  const getStockStatus = (stock:number) => {
    if(stock===0) return {label:'Out of Stock',cls:'error',color:'#ef4444'};
    if(stock<=5)  return {label:'Critical',cls:'error',color:'#ef4444'};
    if(stock<=10) return {label:'Low Stock',cls:'warning',color:'#f59e0b'};
    return {label:'In Stock',cls:'success',color:'#10b981'};
  };

  const totalItems = stockItems.length;
  const lowCount = stockItems.filter(i=>i.stock>0&&i.stock<=10).length;
  const outCount = stockItems.filter(i=>i.stock===0).length;
  const inStockCount = stockItems.filter(i=>i.stock>10).length;

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        <div className="prem-header fade-in-up" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0e7490 100%)', boxShadow: '0 8px 32px rgba(15,118,110,0.28)' }}>
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" style={{ background: '#5eead4', boxShadow: '0 0 6px #5eead4' }} />Inventory</div>
            <h1 className="prem-header-title">Stock Management</h1>
            <p className="prem-header-sub">View and update inventory levels across all variants</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{totalItems}</div><div className="prem-stat-chip-label">Total</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{inStockCount}</div><div className="prem-stat-chip-label">In Stock</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{lowCount}</div><div className="prem-stat-chip-label">Low</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{outCount}</div><div className="prem-stat-chip-label">Out</div></div>
          </div>
        </div>

        {alert&&<Alert type={alert.type} message={alert.message} onClose={()=>setAlert(null)}/>}

        <div className="prem-controls fade-in-up">
          <div className="prem-search">
            <Search className="prem-search-icon" size={16}/>
            <input placeholder="Search products, variants, barcode…" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
          </div>
          <div className="prem-filter-pills">
            {([['all','All'],['low','Low Stock'],['out','Out of Stock']] as const).map(([v,l])=>(
              <button key={v} className={`prem-pill ${stockFilter===v?'active':''}`} onClick={()=>setStockFilter(v)}>{l}</button>
            ))}
          </div>
          <span style={{marginLeft:'auto',fontSize:'0.8rem',color:'var(--text-muted)',fontWeight:600,whiteSpace:'nowrap'}}>{filteredItems.length} items</span>
        </div>

        <div className="prem-table-card fade-in-up">
          <table className="prem-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Brand</th><th>Variant</th><th>Stock</th><th>Status</th><th>Price</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filteredItems.map(item => {
                const ss = getStockStatus(item.stock);
                return (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                        <div className="prem-icon teal"><Package size={16}/></div>
                        <div>
                          <div style={{fontWeight:700,color:'var(--text-primary)',fontSize:'0.875rem'}}>{item.productName}</div>
                          {item.barcode&&<span className="prem-slug">{item.barcode}</span>}
                        </div>
                      </div>
                    </td>
                    <td><span className="prem-badge info">{item.categoryName}</span></td>
                    <td><span className="prem-badge neutral">{item.brandName}</span></td>
                    <td>
                      <div style={{display:'flex',gap:'4px'}}>
                        <span className="prem-badge info">{item.size}</span>
                        <span className="prem-badge neutral">{item.color}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{fontWeight:800,fontSize:'1.2rem',color:ss.color,lineHeight:1}}>{item.stock}</div>
                      <div style={{width:'50px',height:'4px',borderRadius:'2px',background:'var(--border)',marginTop:'4px',overflow:'hidden'}}>
                        <div style={{width:`${Math.min(100,(item.stock/50)*100)}%`,height:'100%',background:ss.color,borderRadius:'2px'}}/>
                      </div>
                    </td>
                    <td><span className={`prem-badge ${ss.cls}`}>{ss.label}</span></td>
                    <td style={{fontWeight:700,color:'var(--text-primary)'}}>₹{item.price.toLocaleString()}</td>
                    <td>
                      <button className="prem-action-btn edit" style={{display:'flex',alignItems:'center',gap:'5px',padding:'7px 12px',fontSize:'0.78rem',fontWeight:700,whiteSpace:'nowrap'}}
                        onClick={()=>{setSelectedVariant(item);setNewStock(item.stock.toString());setIsUpdateModalOpen(true);}}>
                        <Edit size={13}/> Update
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredItems.length===0&&(
                <tr><td colSpan={8}><div className="prem-empty"><Package size={40}/><p>No items found</p><span>Try adjusting your search or filter</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isUpdateModalOpen} onClose={()=>{setIsUpdateModalOpen(false);setSelectedVariant(null);setNewStock("");}} title="Update Stock Quantity">
        {selectedVariant&&(
          <form onSubmit={e=>{e.preventDefault();handleUpdateStock(selectedVariant.variantId,parseInt(newStock));}} style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
            <div style={{background:'var(--surface)',borderRadius:'14px',padding:'1rem',border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'6px'}}>
              <div style={{fontWeight:700,color:'var(--text-primary)',fontSize:'1rem'}}>{selectedVariant.productName}</div>
              <div style={{display:'flex',gap:'6px'}}>
                <span className="prem-badge info">{selectedVariant.size}</span>
                <span className="prem-badge neutral">{selectedVariant.color}</span>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',marginTop:'4px'}}>
                <span style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Current Stock</span>
                <span style={{fontWeight:800,color:getStockStatus(selectedVariant.stock).color,fontSize:'1.1rem'}}>{selectedVariant.stock} units</span>
              </div>
              <div style={{display:'flex',justifyContent:'space-between'}}>
                <span style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Price</span>
                <span style={{fontWeight:700,color:'var(--text-primary)'}}>₹{selectedVariant.price.toLocaleString()}</span>
              </div>
            </div>
            <Input label="New Stock Quantity" type="number" value={newStock} onChange={e=>setNewStock(e.target.value)} placeholder="Enter new quantity" min="0" required/>
            <div style={{display:'flex',gap:'0.75rem',justifyContent:'flex-end',marginTop:'0.5rem'}}>
              <Button type="button" variant="outline" onClick={()=>{setIsUpdateModalOpen(false);setSelectedVariant(null);setNewStock("");}}>Cancel</Button>
              <Button type="submit">Update Stock</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default StockManagement;