import React, { useEffect, useState } from "react";
import { Search, Eye, Printer, FileText, Trash2, CheckCircle } from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Alert from "../components/common/Alert";
import { Invoice } from "../types";
import invoiceService from "../functions/invoice";

const Invoices: React.FC = () => {
  const [getInvoices, setGetAllInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<"all"|"today"|"week"|"month">("all");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice|null>(null);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [alert, setAlert] = useState<{type:"success"|"error";message:string}|null>(null);

  useEffect(() => { if(alert){const t=setTimeout(()=>setAlert(null),3000);return()=>clearTimeout(t);} },[alert]);

  const getAllInvoices = async () => {
    try { setGetAllInvoices((await invoiceService.getAllInvoices() as any)||[]); }
    catch { setAlert({type:"error",message:"Failed to fetch invoices."}); }
  };

  const handleViewInvoice = async (id:string) => {
    try { const inv=await invoiceService.getInvoiceById(id); setSelectedInvoice({...inv,items:inv.invoiceItems||[]}); setIsViewModalOpen(true); }
    catch { setAlert({type:"error",message:"Failed to load invoice."}); }
  };

  const handleDeleteInvoice = async (id:string) => {
    try { await invoiceService.deleteInvoice(id); setAlert({type:"success",message:"Invoice deleted."}); getAllInvoices(); setIsDeleteModalOpen(false); setSelectedInvoice(null); }
    catch { setAlert({type:"error",message:"Failed to delete invoice."}); }
  };

  const handleDeleteMultiple = async () => {
    try { await Promise.all(selectedInvoices.map(id=>invoiceService.deleteInvoice(id))); setAlert({type:"success",message:`${selectedInvoices.length} invoices deleted.`}); setSelectedInvoices([]); setIsSelectAll(false); getAllInvoices(); setIsDeleteModalOpen(false); }
    catch { setAlert({type:"error",message:"Failed to delete some invoices."}); }
  };

  const handleSelectInvoice = (id:string) => setSelectedInvoices(p=>p.includes(id)?p.filter(i=>i!==id):[...p,id]);
  const handleSelectAll = () => { if(isSelectAll){setSelectedInvoices([]);setIsSelectAll(false);}else{setSelectedInvoices(filteredInvoices.map(i=>i.id).filter(Boolean) as string[]);setIsSelectAll(true);} };

  useEffect(()=>{getAllInvoices();},[]);

  const filteredInvoices = getInvoices.filter(inv => {
    const ms=(inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase())||false)||(inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase())||false)||(inv.paymentMode?.toLowerCase().includes(searchTerm.toLowerCase())||false);
    const d=inv.createdAt?new Date(inv.createdAt):new Date();const today=new Date();const weekAgo=new Date(today.getTime()-7*86400000);const monthAgo=new Date(today.getTime()-30*86400000);
    const md=dateFilter==="all"||(dateFilter==="today"&&d.toDateString()===today.toDateString())||(dateFilter==="week"&&d>=weekAgo)||(dateFilter==="month"&&d>=monthAgo);
    return ms&&md;
  });

  const handlePrintInvoice = (inv:Invoice) => {
    const w=window.open("","_blank","width=800,height=600");if(!w){setAlert({type:"error",message:"Popup blocked."});return;}
    w.document.write(`<!DOCTYPE html><html><head><title>Invoice ${inv.invoiceNumber}</title><style>body{font-family:Arial,sans-serif;margin:20px}.header{text-align:center;margin-bottom:30px}.items-table{width:100%;border-collapse:collapse;margin-bottom:20px}.items-table th,.items-table td{border:1px solid #ddd;padding:8px;text-align:left}.items-table th{background:#f5f5f5}.totals{text-align:right}.total-row{font-weight:bold}</style></head><body><div class="header"><h1>CLOTHING STORE</h1><h2>INVOICE</h2></div><p><strong>Invoice:</strong> ${inv.invoiceNumber}</p><p><strong>Date:</strong> ${inv.createdAt?new Date(inv.createdAt).toLocaleDateString():'N/A'}</p><p><strong>Payment:</strong> ${inv.paymentMode?.toUpperCase()||'N/A'}</p><table class="items-table"><thead><tr><th>Item</th><th>Size</th><th>Color</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${inv.invoiceItems?.map(item=>`<tr><td>${item.variant?.product?.name||'N/A'}</td><td>${item.variant?.size||item.size||'N/A'}</td><td>${item.variant?.color||item.color||'N/A'}</td><td>${item.quantity}</td><td>₹${(item.variant?.price||item.unitPrice||0).toLocaleString()}</td><td>₹${(item.total||0).toLocaleString()}</td></tr>`).join('')||''}</tbody></table><div class="totals"><div class="total-row">Total: ₹${inv.total?.toLocaleString()||'0'}</div></div></body></html>`);
    w.document.close();w.focus();w.print();w.close();
  };

  const totalRevenue=getInvoices.reduce((s,i)=>s+(Number(i.total)||0),0);
  const paidCount=getInvoices.filter(i=>i.status==='paid').length;

  return (
    <div className="page-shell">
      <div className="page-blob-tl"/><div className="page-blob-br"/>
      <div className="page-inner">
        <div className="prem-header fade-in-up">
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot"/>Sales & Records</div>
            <h1 className="prem-header-title">Invoices</h1>
            <p className="prem-header-sub">Track and manage all sales transactions</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{getInvoices.length}</div><div className="prem-stat-chip-label">Total</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">₹{(totalRevenue/1000).toFixed(0)}k</div><div className="prem-stat-chip-label">Revenue</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{paidCount}</div><div className="prem-stat-chip-label">Paid</div></div>
          </div>
        </div>

        {alert&&<Alert type={alert.type} message={alert.message} onClose={()=>setAlert(null)}/>}

        <div className="prem-controls fade-in-up" style={{animationDelay:'0.08s'}}>
          <div className="prem-search">
            <Search className="prem-search-icon" size={16}/>
            <input placeholder="Search by invoice #, customer, payment…" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
          </div>
          <div className="prem-filter-pills">
            {(['all','today','week','month'] as const).map(f=>(
              <button key={f} className={`prem-pill ${dateFilter===f?'active':''}`} onClick={()=>setDateFilter(f)}>
                {f==='all'?'All Time':f==='today'?'Today':f==='week'?'This Week':'This Month'}
              </button>
            ))}
          </div>
          {selectedInvoices.length>0&&(
            <button onClick={()=>setIsDeleteModalOpen(true)} style={{display:'flex',alignItems:'center',gap:'0.5rem',padding:'0.5rem 1rem',borderRadius:'10px',background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.25)',color:'#ef4444',fontWeight:700,cursor:'pointer',fontSize:'0.8rem'}}>
              <Trash2 size={14}/> Delete ({selectedInvoices.length})
            </button>
          )}
          <span style={{marginLeft:'auto',fontSize:'0.8rem',color:'var(--text-muted)',fontWeight:600,whiteSpace:'nowrap'}}>{filteredInvoices.length} results</span>
        </div>

        <div className="prem-table-card fade-in-up" style={{animationDelay:'0.14s'}}>
          <table className="prem-table">
            <thead>
              <tr>
                <th style={{width:40}}><input type="checkbox" checked={isSelectAll} onChange={handleSelectAll} style={{width:16,height:16,accentColor:'#6366f1',cursor:'pointer'}}/></th>
                <th>Invoice</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv)=>(
                <tr key={inv.id}>
                  <td><input type="checkbox" checked={selectedInvoices.includes(inv.id||'')} onChange={()=>handleSelectInvoice(inv.id||'')} style={{width:16,height:16,accentColor:'#6366f1',cursor:'pointer'}}/></td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                      <div className="prem-icon indigo"><FileText size={15}/></div>
                      <span style={{fontWeight:700,color:'#6366f1',fontSize:'0.875rem'}}>{inv.invoiceNumber}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{fontWeight:600,color:'var(--text-primary)',fontSize:'0.875rem'}}>{inv.customer?.name||inv.customerName||'Walk-in'}</div>
                    {inv.customer?.phone&&<div style={{fontSize:'0.72rem',color:'var(--text-muted)'}}>{inv.customer.phone}</div>}
                  </td>
                  <td style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{inv.createdAt?new Date(inv.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'N/A'}</td>
                  <td><span className="prem-badge info">{inv.invoiceItems.length} items</span></td>
                  <td style={{fontWeight:800,color:'var(--text-primary)',fontSize:'0.95rem'}}>₹{inv.total.toLocaleString()}</td>
                  <td><span className="prem-badge neutral" style={{textTransform:'capitalize'}}>{inv.paymentMode||'N/A'}</span></td>
                  <td><span className={`prem-badge ${inv.status==='paid'?'success':'error'}`}>{inv.status==='paid'?<CheckCircle size={11}/>:null}{inv.status}</span></td>
                  <td>
                    <div style={{display:'flex',gap:5}}>
                      <button className="prem-action-btn view" onClick={()=>inv.id&&handleViewInvoice(inv.id)}><Eye size={14}/></button>
                      <button className="prem-action-btn print" onClick={()=>handlePrintInvoice(inv)}><Printer size={14}/></button>
                      <button className="prem-action-btn del" onClick={()=>{setSelectedInvoice(inv);setIsDeleteModalOpen(true);}}><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length===0&&(
                <tr><td colSpan={9}><div className="prem-empty"><FileText size={40}/><p>No invoices found</p><span>Try adjusting your search or date filter</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isDeleteModalOpen} onClose={()=>setIsDeleteModalOpen(false)} title="Confirm Delete">
        <div style={{textAlign:'center',padding:'1.5rem 1rem'}}>
          <div style={{width:'60px',height:'60px',borderRadius:'50%',background:'rgba(239,68,68,0.1)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1rem'}}><Trash2 size={28} color="#ef4444"/></div>
          <p style={{fontWeight:700,color:'var(--text-primary)',marginBottom:'0.5rem'}}>{selectedInvoices.length>0?`Delete ${selectedInvoices.length} invoice(s)?`:`Delete ${selectedInvoice?.invoiceNumber}?`}</p>
          <p style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>This action cannot be undone.</p>
          <div style={{display:'flex',justifyContent:'center',gap:'0.75rem',marginTop:'1.5rem'}}>
            <Button type="button" variant="outline" onClick={()=>setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button type="button" onClick={()=>selectedInvoices.length>0?handleDeleteMultiple():selectedInvoice&&handleDeleteInvoice(selectedInvoice.id)}>Delete</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isViewModalOpen} onClose={()=>{setIsViewModalOpen(false);setSelectedInvoice(null);}} title={`Invoice ${selectedInvoice?.invoiceNumber}`} size="lg">
        {selectedInvoice&&(
          <div style={{display:'flex',flexDirection:'column',gap:'1.25rem'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem'}}>
              {[['Date',selectedInvoice.createdAt?new Date(selectedInvoice.createdAt).toLocaleDateString():'N/A'],['Customer',selectedInvoice.customer?.name||selectedInvoice.customerName||'Walk-in'],['Payment',(selectedInvoice.paymentMode?.toUpperCase()||'N/A')],['Status',selectedInvoice.status]].map(([k,v])=>(
                <div key={k} style={{background:'var(--surface)',borderRadius:'12px',padding:'0.875rem',border:'1px solid var(--border)'}}>
                  <div style={{fontSize:'0.7rem',color:'var(--text-muted)',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'4px'}}>{k}</div>
                  <div style={{fontWeight:700,color:'var(--text-primary)'}}>{v}</div>
                </div>
              ))}
            </div>
            <div className="prem-table-card">
              <table className="prem-table">
                <thead><tr><th>Product</th><th>Size</th><th>Color</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                <tbody>
                  {selectedInvoice?.invoiceItems?.length>0?selectedInvoice.invoiceItems.map(item=>(
                    <tr key={item.id}><td style={{fontWeight:600,color:'var(--text-primary)'}}>{item.variant?.product?.name}</td><td>{item.variant?.size||item.size}</td><td>{item.variant?.color||item.color}</td><td>{item.quantity}</td><td>₹{(item.variant?.price||item.unitPrice||0).toLocaleString()}</td><td style={{fontWeight:700}}>₹{(item.total??0).toLocaleString()}</td></tr>
                  )):<tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:'2rem'}}>No items</td></tr>}
                </tbody>
              </table>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'0.5rem',alignItems:'flex-end',background:'var(--surface)',borderRadius:'14px',padding:'1.25rem',border:'1px solid var(--border)'}}>
              <div style={{display:'flex',gap:'2rem',fontSize:'0.875rem',color:'var(--text-muted)'}}><span>Subtotal</span><span>₹{selectedInvoice.subtotal?.toLocaleString()||0}</span></div>
              {selectedInvoice.discount>0&&<div style={{display:'flex',gap:'2rem',fontSize:'0.875rem',color:'var(--text-muted)'}}><span>Discount</span><span>-₹{selectedInvoice.discount.toLocaleString()}</span></div>}
              <div style={{display:'flex',gap:'2rem',fontSize:'0.875rem',color:'var(--text-muted)'}}><span>Tax</span><span>₹{selectedInvoice.tax?.toLocaleString()||0}</span></div>
              <div style={{display:'flex',gap:'2rem',fontWeight:800,fontSize:'1.15rem',color:'var(--text-primary)',borderTop:'1px solid var(--border)',paddingTop:'0.75rem',marginTop:'0.25rem',width:'100%',justifyContent:'flex-end'}}><span>Total</span><span>₹{selectedInvoice.total.toLocaleString()}</span></div>
            </div>
            <div style={{display:'flex',justifyContent:'flex-end'}}><Button variant="outline" onClick={()=>handlePrintInvoice(selectedInvoice)}><Printer size={16}/> Print Invoice</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Invoices;
