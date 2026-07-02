import React, { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Folder, CheckCircle, XCircle } from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Alert from "../components/common/Alert";
import { Category } from "../types/index";
import CategoryService from "../functions/category";

const Categories: React.FC = () => {
  const [allCategories, setAllCategories] = useState<Category[] | any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", status: "active" });

  const resetForm = () => { setFormData({ name: "", status: "active" }); setEditingCategory(null); };

  const getAllCategory = async () => {
    try { setAllCategories(await CategoryService.getAllCategories() || []); }
    catch { setAlert({ type: "error", message: "Failed to fetch categories." }); setAllCategories([]); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { setAlert({ type: "error", message: "Category name is required" }); return; }
    try {
      if (editingCategory) await CategoryService.updateCategory(editingCategory.id, formData.name, formData.status);
      else await CategoryService.createCategory(formData.name, formData.status);
      setAlert({ type: "success", message: editingCategory ? "Category updated!" : "Category added!" });
      getAllCategory(); setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm();
    } catch { setAlert({ type: "error", message: "Failed to save category." }); }
  };

  const handleEdit = (c: Category) => { setEditingCategory(c); setFormData({ name: c.name, status: c.status }); setIsEditModalOpen(true); };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    try { await CategoryService.deleteCategory(id); setAlert({ type: "success", message: "Category deleted." }); getAllCategory(); }
    catch { setAlert({ type: "error", message: "Failed to delete category." }); }
  };

  useEffect(() => { getAllCategory(); }, []);
  useEffect(() => { if (alert) { const t = setTimeout(() => setAlert(null), 3000); return () => clearTimeout(t); } }, [alert]);

  const filtered = allCategories.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="page-shell">
      <div className="page-blob-tl" /><div className="page-blob-br" />
      <div className="page-inner">
        <div className="prem-header fade-in-up">
          <div>
            <div className="prem-header-eyebrow"><span className="prem-header-dot" />Inventory Management</div>
            <h1 className="prem-header-title">Categories</h1>
            <p className="prem-header-sub">Organise your product taxonomy</p>
          </div>
          <div className="prem-header-actions">
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allCategories.length}</div><div className="prem-stat-chip-label">Total</div></div>
            <div className="prem-stat-chip"><div className="prem-stat-chip-value">{allCategories.filter((c:any) => c.status === 'active').length}</div><div className="prem-stat-chip-label">Active</div></div>
            <button className="prem-btn-primary" onClick={() => setIsAddModalOpen(true)}><Plus size={16} /> Add Category</button>
          </div>
        </div>

        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div className="prem-controls fade-in-up" style={{ animationDelay: '0.08s' }}>
          <div className="prem-search">
            <Search className="prem-search-icon" size={16} />
            <input placeholder="Search categories…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filtered.length} categor{filtered.length !== 1 ? 'ies' : 'y'}
          </span>
        </div>

        <div className="prem-table-card fade-in-up" style={{ animationDelay: '0.14s' }}>
          <table className="prem-table">
            <thead>
              <tr><th>Category</th><th>Slug</th><th>Status</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((d: any) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="prem-icon indigo"><Folder size={16} /></div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{d.name}</span>
                    </div>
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
                <tr><td colSpan={5}><div className="prem-empty"><Folder size={40} /><p>No categories found</p><span>Try a different search</span></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }} title={editingCategory ? "Edit Category" : "Add New Category"}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input label="Category Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter category name" required />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Status</label>
            <select className="prem-select" style={{ width: '100%' }} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button type="button" variant="outline" onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }}>Cancel</Button>
            <Button type="submit">{editingCategory ? "Update" : "Add"} Category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;