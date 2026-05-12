import React, { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Tag, Folder } from "lucide-react";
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
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [formData, setFormData] = useState({ name: "", status: "active" });

  const resetForm = () => {
    setFormData({ name: "", status: "active" });
    setEditingCategory(null);
  };

  const getAllCategory = async () => {
    try {
      const categories: any = await CategoryService.getAllCategories();
      setAllCategories(categories || []);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to fetch category." });
      setAllCategories([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, status } = formData;
    if (!name.trim()) {
      setAlert({ type: "error", message: "Category name is required" });
      return;
    }

    try {
      if (editingCategory) {
        await CategoryService.updateCategory(editingCategory.id, name, status);
        setAlert({ type: "success", message: "Category updated successfully" });
      } else {
        await CategoryService.createCategory(name, status);
        setAlert({ type: "success", message: "Category added successfully" });
      }
      getAllCategory();
      setIsAddModalOpen(false);
      setIsEditModalOpen(false);
      resetForm();
    } catch (error) {
      setAlert({ type: "error", message: "Failed to save category." });
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, status: category.status });
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string | any) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        await CategoryService.deleteCategory(id);
        setAlert({ type: "success", message: "Category deleted successfully" });
        getAllCategory();
      } catch (error) {
        setAlert({ type: "error", message: "Failed to delete category." });
      }
    }
  };

  useEffect(() => {
    getAllCategory();
  }, []);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [alert]);

  return (
    <div className="page categories-page" style={{ padding: '1.5rem 2rem' }}>
      <div className="saas-page-header fade-in-up">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>Inventory</p>
          <h1 className="saas-page-header-title">Categories</h1>
          <p className="saas-page-header-sub">Organise your product taxonomy</p>
        </div>
        <button className="btn-saas-primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={16} /> Add Category
        </button>
      </div>
      <div className="page-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div className="saas-filters-row">
          <div className="saas-search-bar">
            <Search className="saas-search-bar-icon" size={15} />
            <input type="text" placeholder="Search categories…" onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {allCategories.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase())).length} categories
          </span>
        </div>

        <div className="saas-table-container">
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allCategories
                .filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((data: Category) => (
                  <tr key={data.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="icon-cell icon-cell-blue"><Folder size={16} /></div>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{data.name}</span>
                      </div>
                    </td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--surface)', padding: '2px 8px', borderRadius: 6 }}>{data.slug}</span></td>
                    <td>
                      <span className={`badge ${data.status === 'active' ? 'badge-success' : 'badge-error'}`}>{data.status}</span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(data.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="tbl-action-btn edit" onClick={() => handleEdit(data)}><Edit size={14} /></button>
                        <button className="tbl-action-btn del" onClick={() => handleDelete(data.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
          resetForm();
        }}
        title={editingCategory ? "Edit Category" : "Add New Category"}
      >
        <form onSubmit={handleSubmit} className="category-form">
          <Input
            label="Category Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter category name"
            required
          />
          <label>Status</label>
          <select
            className="category-select"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <div className="form-actions">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingCategory ? "Update" : "Add"} category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;