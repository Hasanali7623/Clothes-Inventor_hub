import React, { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Printer,
  FileText,
  Trash2,
} from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Alert from "../components/common/Alert";
import { Invoice, InvoiceItem } from "../types";
import invoiceService from "../functions/invoice";

const Invoices: React.FC = () => {
  const [getInvoices, setGetAllInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "week" | "month"
  >("all");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const getAllInvoices = async () => {
    try {
      const invoices: any = await invoiceService.getAllInvoices();
      setGetAllInvoices(invoices || []);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to fetch invoices." });
      setGetAllInvoices([]);
    }
  };

  const handleViewInvoice = async (invoiceId: string) => {
    try {
      const invoice = await invoiceService.getInvoiceById(invoiceId);

      const fullInvoice = {
        ...invoice,
        items: invoice.invoiceItems || invoice.invoiceItems || [],
      };

      setSelectedInvoice(fullInvoice);
      setIsViewModalOpen(true);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to load invoice details." });
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    try {
      await invoiceService.deleteInvoice(invoiceId);
      setAlert({ type: "success", message: "Invoice deleted successfully." });
      getAllInvoices();
      setIsDeleteModalOpen(false);
      setSelectedInvoice(null);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to delete invoice." });
    }
  };

  const handleDeleteMultipleInvoices = async () => {
    try {
      const deletePromises = selectedInvoices.map(id => invoiceService.deleteInvoice(id));
      await Promise.all(deletePromises);
      setAlert({ type: "success", message: `${selectedInvoices.length} invoice(s) deleted successfully.` });
      setSelectedInvoices([]);
      setIsSelectAll(false);
      getAllInvoices();
      setIsDeleteModalOpen(false);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to delete some invoices." });
    }
  };

  const handleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoices(prev => 
      prev.includes(invoiceId) 
        ? prev.filter(id => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const handleSelectAll = () => {
    if (isSelectAll) {
      setSelectedInvoices([]);
      setIsSelectAll(false);
    } else {
      const allIds = filteredInvoices.map(invoice => invoice.id).filter(Boolean) as string[];
      setSelectedInvoices(allIds);
      setIsSelectAll(true);
    }
  };

  useEffect(() => {
    getAllInvoices();
  }, []);

  const filteredInvoices = getInvoices.filter((invoice) => {
    const matchesSearch =
      (invoice.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (invoice.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (invoice.paymentMode?.toLowerCase().includes(searchTerm.toLowerCase()) || false);

    const invoiceDate = invoice.createdAt ? new Date(invoice.createdAt) : new Date();
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const matchesDate =
      dateFilter === "all" ||
      (dateFilter === "today" &&
        invoiceDate.toDateString() === today.toDateString()) ||
      (dateFilter === "week" && invoiceDate >= weekAgo) ||
      (dateFilter === "month" && invoiceDate >= monthAgo);

    return matchesSearch && matchesDate;
  });

  const handlePrintInvoice = (invoice: Invoice) => {
    try {
      const printWindow = window.open("", "_blank", "width=800,height=600,scrollbars=yes,resizable=yes");
      if (!printWindow) {
        setAlert({ type: "error", message: "Popup blocked. Please allow popups for this site and try again." });
        return;
      }

      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .invoice-details { margin-bottom: 20px; }
            .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .items-table th { background-color: #f5f5f5; }
            .totals { text-align: right; }
            .total-row { font-weight: bold; font-size: 1.1em; }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>CLOTHING STORE</h1>
            <h2>INVOICE</h2>
          </div>
          
          <div class="invoice-details">
            <p><strong>Invoice Number:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${invoice.createdAt ? new Date(
              invoice.createdAt
            ).toLocaleDateString() : 'N/A'}</p>
            ${
              invoice.customerName
                ? `<p><strong>Customer:</strong> ${invoice.customerName}</p>`
                : ""
            }
            <p><strong>Payment Mode:</strong> ${invoice.paymentMode?.toUpperCase() || 'N/A'}</p>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Size</th>
                <th>Color</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.invoiceItems?.map(item => `
                <tr>
                  <td>${item.variant?.product?.name || 'N/A'}</td>
                  <td>${item.variant?.size || item.size || 'N/A'}</td>
                  <td>${item.variant?.color || item.color || 'N/A'}</td>
                  <td>${item.quantity}</td>
                  <td>₹${(item.variant?.price || item.unitPrice || 0).toLocaleString()}</td>
                  <td>₹${(item.total || 0).toLocaleString()}</td>
                </tr>
              `).join('') || ''}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal: ₹${invoice.subtotal?.toLocaleString() || '0'}</span>
            </div>
            ${invoice.discount > 0 ? `
              <div class="total-row">
                <span>Discount: -₹${invoice.discount.toLocaleString()}</span>
              </div>
            ` : ''}
            <div class="total-row">
              <span>Tax: ₹${invoice.tax?.toLocaleString() || '0'}</span>
            </div>
            <div class="total-row">
              <span>Total: ₹${invoice.total?.toLocaleString() || '0'}</span>
            </div>
          </div>
        </body>
        </html>
      `;

      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    } catch (error) {
      setAlert({ type: "error", message: "Failed to print invoice" });
    }
  };


  return (
    <div className="page invoices-page" style={{ padding: '1.5rem 2rem' }}>
      {/* SaaS Header */}
      <div className="saas-page-header fade-in-up">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>Sales &amp; Records</p>
          <h1 className="saas-page-header-title">Invoices</h1>
          <p className="saas-page-header-sub">Track and manage all your sales invoices</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div style={{ textAlign: 'right', color: 'rgba(255,255,255,0.8)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', lineHeight: 1 }}>{getInvoices.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', marginTop: 2 }}>Total invoices</div>
          </div>
        </div>
      </div>
      <div className="page-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {/* Toolbar */}
        <div className="saas-filters-row">
          <div className="saas-search-bar">
            <Search className="saas-search-bar-icon" size={15} />
            <input type="text" placeholder="Search by invoice #, customer, payment…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>

          <div className="saas-filter-tabs">
            {(['all','today','week','month'] as const).map(f => (
              <button key={f} className={`saas-filter-tab${dateFilter === f ? ' active' : ''}`} onClick={() => setDateFilter(f)}>
                {f === 'all' ? 'All Time' : f === 'today' ? 'Today' : f === 'week' ? 'This Week' : 'This Month'}
              </button>
            ))}
          </div>

          {selectedInvoices.length > 0 && (
            <button className="btn-saas-danger" onClick={() => setIsDeleteModalOpen(true)}>
              <Trash2 size={14} /> Delete ({selectedInvoices.length})
            </button>
          )}

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>
            {filteredInvoices.length} result{filteredInvoices.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div className="saas-table-container">
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr style={{ background: 'var(--surface)' }}>
                <th style={{ width: 40 }}>
                  <input type="checkbox" checked={isSelectAll} onChange={handleSelectAll}
                    style={{ width: 16, height: 16, accentColor: '#6366f1', cursor: 'pointer' }} />
                </th>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice, idx) => (
                <tr key={invoice.id} style={{ background: idx % 2 === 0 ? 'var(--surface-card)' : 'var(--surface)' }}>
                  <td>
                    <input type="checkbox"
                      checked={selectedInvoices.includes(invoice.id || '')}
                      onChange={() => handleSelectInvoice(invoice.id || '')}
                      style={{ width: 16, height: 16, accentColor: '#6366f1', cursor: 'pointer' }} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div className="icon-cell icon-cell-slate"><FileText size={15} /></div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{invoice.invoiceNumber}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem', lineHeight: 1.2 }}>
                      {invoice.customer?.name ? invoice.customer.name.charAt(0).toUpperCase() + invoice.customer.name.slice(1) : 'Walk-in'}
                    </div>
                    {invoice.customer?.phone && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{invoice.customer.phone}</div>}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                  </td>
                  <td>
                    <span className="badge badge-info">{invoice.invoiceItems.length} items</span>
                  </td>
                  <td style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                    ₹{invoice.total.toLocaleString()}
                  </td>
                  <td>
                    <span className={`badge ${invoice.paymentMode === 'cash' ? 'badge-success' : 'badge-info'}`}>
                      {invoice.paymentMode || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${invoice.status === 'paid' ? 'badge-success' : 'badge-error'}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button className="tbl-action-btn view" onClick={() => invoice.id && handleViewInvoice(invoice.id)}><Eye size={14} /></button>
                      <button className="tbl-action-btn print" onClick={() => handlePrintInvoice(invoice)}><Printer size={14} /></button>
                      <button className="tbl-action-btn del" onClick={() => { setSelectedInvoice(invoice); setIsDeleteModalOpen(true); }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInvoices.length === 0 && (
            <div className="saas-empty-state">
              <FileText size={48} />
              <p>No invoices found</p>
              <span>Try adjusting your search or date filter</span>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title={selectedInvoices.length > 0 ? "Delete Selected Invoices" : "Delete Invoice"}
      >
        <div style={{textAlign:'center', padding:'2em 1em'}}>
          <Trash2 size={40} style={{color:'var(--error-500)', marginBottom:8}} />
          {selectedInvoices.length > 0 ? (
            <>
              <p>Are you sure you want to delete <b>{selectedInvoices.length}</b> selected invoice(s)?</p>
              <p>This action cannot be undone.</p>
            </>
          ) : (
            <>
              <p>Are you sure you want to delete invoice <b>{selectedInvoice?.invoiceNumber}</b>?</p>
              <p>This action cannot be undone.</p>
            </>
          )}
          <div style={{display:'flex', justifyContent:'center', gap:'1em', marginTop:'2em'}}>
            <Button type="button" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="button" 
              className="danger" 
              onClick={() => {
                if (selectedInvoices.length > 0) {
                  handleDeleteMultipleInvoices();
                } else if (selectedInvoice) {
                  handleDeleteInvoice(selectedInvoice.id);
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedInvoice(null);
        }}
        title={`Invoice ${selectedInvoice?.invoiceNumber}`}
        size="lg"
      >
        {selectedInvoice && (
          <div className="invoice-view">
            <div className="invoice-header">
              <div className="invoice-info">
                <p>
                  <strong>Date:</strong>{" "}
                  {selectedInvoice.createdAt ? new Date(selectedInvoice.createdAt).toLocaleDateString() : 'N/A'}
                </p>
                <p>
                  <strong>Customer:</strong>{" "}
                  {selectedInvoice.customer?.name ? 
                    selectedInvoice.customer?.name.charAt(0).toUpperCase() + selectedInvoice.customer?.name.slice(1) 
                    : "Walk-in Customer"}
                </p>
                <p>
                  <strong>Payment Mode:</strong>{" "}
                  {selectedInvoice.paymentMode?.toUpperCase() || 'N/A'}
                </p>
                <p>
                  <strong>Status:</strong> {selectedInvoice.status}
                </p>
              </div>
            </div>

            <div className="invoice-items">
              <h4>Items</h4>
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Size</th>
                    <th>Color</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice?.invoiceItems?.length > 0 ? (
                    selectedInvoice.invoiceItems.map((item) => (
                      <tr key={item.id}>
                        <td>{item.variant?.product?.name}</td>
                        <td>{item.variant?.size || item.size}</td>
                        <td>{item.variant?.color || item.color}</td>
                        <td>{item.quantity}</td>
                        <td>₹{(item.variant?.price || item.unitPrice || 0).toLocaleString()}</td>
                        <td>₹{(item.total ?? 0).toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>No items in this invoice.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="invoice-totals">
              <div className="totals-summary">
                <div className="total-line">
                  <span>Subtotal:</span>
                  <span>₹{selectedInvoice.subtotal.toLocaleString()}</span>
                </div>
                {selectedInvoice.discount > 0 && (
                  <div className="total-line">
                    <span>Discount:</span>
                    <span>-₹{selectedInvoice.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="total-line">
                  <span>Tax:</span>
                  <span>₹{selectedInvoice.tax.toLocaleString()}</span>
                </div>
                <div className="total-line total-final">
                  <span>Total:</span>
                  <span>₹{selectedInvoice.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <Button
                variant="outline"
                onClick={() => handlePrintInvoice(selectedInvoice)}
              >
                <Printer size={16} />
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Invoices;
