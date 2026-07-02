import React, { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Tag, CheckCircle, XCircle } from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Alert from "../components/common/Alert";
import { Brand } from "../types";
import BrandService from "../functions/brand";

const Brands: React.FC = () => {
  const [allBrand, setAllBrand] = useState<Brand[] | any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", status: "active" });

  const resetForm = () => { setFormData({ name: "", status: "active" }); setEditingBrand(null); };

  const getAllBrands = async () => {
    try { setAllBrand(await BrandService.getAllBrand() || []); }
    catch { setAlert({ type: "error", message: "Failed to fetch brands." }); setAllBrand([]); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { setAlert({ type: "error", message: "Brand name is required" }); return; }
    try {
      if (editingBrand) await BrandService.updateBrand(editingBrand.id, formData.name, formData.status);
      else await BrandService.createBrand(formData.name, formData.status);
      setAlert({ type: "success", message: editingBrand ? "Brand updated!" : "Brand added!" });
      getAllBrands(); setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm();
    } catch { setAlert({ type: "error", message: "Failed to save brand." }); }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand); setFormData({ name: brand.name, status: brand.status }); setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this brand?")) return;
    try { await BrandService.deleteBrand(id); setAlert({ type: "success", message: "Brand deleted." }); getAllBrands(); }
    catch { setAlert({ type: "error", message: "Failed to delete brand." }); }
  };

  useEffect(() => { getAllBrands(); }, []);
  useEffect(() => { if (alert) { const t = setTimeout(() => setAlert(null), 3000); return () => clearTimeout(t); } }, [alert]);

  const filtered = allBrand.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const activeCount = allBrand.filter(d => d.status === 'active').length;

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        {/* Header */}
        <div className="prem-header fade-in-up">
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" />Inventory Management</div>
            <h1 className="prem-header-title">Brands</h1>
            <p className="prem-header-sub">Manage your product brand portfolio</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allBrand.length}</div><div className="prem-stat-chip-label">Total</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{activeCount}</div><div className="prem-stat-chip-label">Active</div></div>
            <button className="prem-btn-primary" onClick={() => setIsAddModalOpen(true)}><Plus size={16} /> Add Brand</button>
          </div>
        </div>

        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {/* Controls */}
        <div className="prem-controls fade-in-up" style={{ animationDelay: '0.08s' }}>
          <div className="prem-search">
            <Search className="prem-search-icon" size={16} />
            <input placeholder="Search brands…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filtered.length} brand{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div className="prem-table-card fade-in-up" style={{ animationDelay: '0.14s' }}>
          <table className="prem-table">
            <thead>
              <tr>
                <th>Brand</th><th>Slug</th><th>Status</th><th>Created</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b: any) => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="prem-icon amber"><Tag size={16} /></div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{b.name}</span>
                    </div>
                  </td>
                  <td><span className="prem-slug">{b.slug}</span></td>
                  <td>
                    <span className={`prem-badge ${b.status === 'active' ? 'success' : 'error'}`}>
                      {b.status === 'active' ? <CheckCircle size={11} /> : <XCircle size={11} />}
                      {b.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="prem-action-btn edit" onClick={() => handleEdit(b)}><Edit size={14} /></button>
                      <button className="prem-action-btn del" onClick={() => handleDelete(b.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5}><div className="prem-empty"><Tag size={40} /><p>No brands found</p><span>Try a different search term</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }} title={editingBrand ? "Edit Brand" : "Add New Brand"}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input label="Brand Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter brand name" required />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Status</label>
            <select className="prem-select" style={{ width: '100%' }} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button type="button" variant="outline" onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }}>Cancel</Button>
            <Button type="submit">{editingBrand ? "Update" : "Add"} Brand</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Brands;
