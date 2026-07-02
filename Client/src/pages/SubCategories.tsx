import React, { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Folders, CheckCircle, XCircle } from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Alert from "../components/common/Alert";
import { SubCategory, Category } from "../types/index";
import SubCategoryService from "../functions/subCategory";
import CategoryService from "../functions/category";

const SubCategories: React.FC = () => {
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allSubCategories, setAllSubCategories] = useState<SubCategory[] | any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", status: "active", categoryId: "" });

  const resetForm = () => { setFormData({ name: "", status: "active", categoryId: "" }); setEditingSubCategory(null); };

  const getAllSubCategories = async () => {
    try { setAllSubCategories(await SubCategoryService.getAllSubCategories() || []); }
    catch { setAlert({ type: "error", message: "Failed to fetch subcategories." }); setAllSubCategories([]); }
  };

  const getAllCategories = async () => {
    try { setAllCategories(await CategoryService.getAllCategories() || []); }
    catch { setAllCategories([]); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { setAlert({ type: "error", message: "Name is required" }); return; }
    if (!formData.categoryId) { setAlert({ type: "error", message: "Please select a category" }); return; }
    try {
      if (editingSubCategory) await SubCategoryService.updateSubCategory(editingSubCategory.id, formData.name, formData.status, formData.categoryId);
      else await SubCategoryService.createSubCategory(formData.name, formData.status, formData.categoryId);
      setAlert({ type: "success", message: editingSubCategory ? "Subcategory updated!" : "Subcategory added!" });
      getAllSubCategories(); setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm();
    } catch { setAlert({ type: "error", message: "Failed to save subcategory." }); }
  };

  const handleEdit = (s: SubCategory) => {
    setEditingSubCategory(s); setFormData({ name: s.name, status: s.status, categoryId: s.categoryId }); setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this subcategory?")) return;
    try { await SubCategoryService.deleteSubCategory(id); setAlert({ type: "success", message: "Deleted." }); getAllSubCategories(); }
    catch { setAlert({ type: "error", message: "Failed to delete." }); }
  };

  useEffect(() => { getAllSubCategories(); getAllCategories(); }, []);
  useEffect(() => { if (alert) { const t = setTimeout(() => setAlert(null), 3000); return () => clearTimeout(t); } }, [alert]);

  const filtered = allSubCategories.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        <div className="prem-header fade-in-up">
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" />Inventory Management</div>
            <h1 className="prem-header-title">Sub-Categories</h1>
            <p className="prem-header-sub">Fine-grained product classification</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allSubCategories.length}</div><div className="prem-stat-chip-label">Total</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allCategories.length}</div><div className="prem-stat-chip-label">Categories</div></div>
            <button className="prem-btn-primary" onClick={() => setIsAddModalOpen(true)}><Plus size={16} /> Add Sub-Category</button>
          </div>
        </div>

        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div className="prem-controls fade-in-up" style={{ animationDelay: '0.08s' }}>
          <div className="prem-search">
            <Search className="prem-search-icon" size={16} />
            <input placeholder="Search subcategories…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="prem-table-card fade-in-up" style={{ animationDelay: '0.14s' }}>
          <table className="prem-table">
            <thead>
              <tr><th>Sub-Category</th><th>Parent Category</th><th>Slug</th><th>Status</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((d: any) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="prem-icon purple"><Folders size={16} /></div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{d.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="prem-badge info">{d.category?.name || '—'}</span>
                  </td>
                  <td><span className="prem-slug">{d.slug}</span></td>
                  <td>
                    <span className={`prem-badge ${d.status === 'active' ? 'success' : 'error'}`}>
                      {d.status === 'active' ? <CheckCircle size={11} /> : <XCircle size={11} />}{d.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(d.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="prem-action-btn edit" onClick={() => handleEdit(d)}><Edit size={14} /></button>
                      <button className="prem-action-btn del" onClick={() => handleDelete(d.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><div className="prem-empty"><Folders size={40} /><p>No subcategories found</p><span>Add your first subcategory</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }} title={editingSubCategory ? "Edit Sub-Category" : "Add Sub-Category"}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input label="Sub-Category Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter name" required />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Parent Category</label>
            <select className="prem-select" style={{ width: '100%' }} required value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: e.target.value })}>
              <option value="">Select Category</option>
              {allCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Status</label>
            <select className="prem-select" style={{ width: '100%' }} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button type="button" variant="outline" onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }}>Cancel</Button>
            <Button type="submit">{editingSubCategory ? "Update" : "Add"} Sub-Category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SubCategories;
