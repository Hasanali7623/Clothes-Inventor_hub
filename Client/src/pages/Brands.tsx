import React, { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Tag } from "lucide-react";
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
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [formData, setFormData] = useState({ name: "", status: "active" });

  const resetForm = () => {
    setFormData({ name: "", status: "active" });
    setEditingBrand(null);
  };

  const getAllBrands = async () => {
    try {
      const brands: any = await BrandService.getAllBrand();
      setAllBrand(brands || []);
    } catch (error) {
      setAlert({ type: "error", message: "Failed to fetch brands." });
      setAllBrand([]); // Set empty array on error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, status } = formData;
    if (!name.trim()) {
      setAlert({ type: "error", message: "Brand name is required" });
      return;
    }

    try {
      if (editingBrand) {
        await BrandService.updateBrand(editingBrand.id, name, status);
        setAlert({ type: "success", message: "Brand updated successfully" });
      } else {
        await BrandService.createBrand(name, status);
        setAlert({ type: "success", message: "Brand added successfully" });
      }
      getAllBrands();
      setIsAddModalOpen(false);
      setIsEditModalOpen(false);
      resetForm();
    } catch (error) {
      setAlert({ type: "error", message: "Failed to save brand." });
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({ name: brand.name, status: brand.status });
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string | any) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      try {
        await BrandService.deleteBrand(id);
        setAlert({ type: "success", message: "Brand deleted successfully" });
        getAllBrands();
      } catch (error) {
        setAlert({ type: "error", message: "Failed to delete brand." });
      }
    }
  };

  useEffect(() => {
    getAllBrands();
  }, []);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 3000); // 3 seconds

      return () => clearTimeout(timer); // Clean up
    }
  }, [alert]);

  return (
    <div className="page brands-page" style={{ padding: '1.5rem 2rem' }}>
      {/* SaaS Page Header */}
      <div className="saas-page-header fade-in-up">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>Inventory</p>
          <h1 className="saas-page-header-title">Brands</h1>
          <p className="saas-page-header-sub">Manage your product brands &amp; labels</p>
        </div>
        <button className="btn-saas-primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={16} /> Add Brand
        </button>
      </div>
      <div className="page-content">
        {alert && (
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        )}

        {/* Search */}
        <div className="saas-filters-row">
          <div className="saas-search-bar">
            <Search className="saas-search-bar-icon" size={15} />
            <input type="text" placeholder="Search brands…" onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {allBrand.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase())).length} brands
          </span>
        </div>

        <div className="brands-table-card" style={{ background: 'var(--surface-card)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface)' }}>
                <th>Brand</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allBrand
                .filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((data: Brand | any) => (
                  <tr key={data.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="icon-cell icon-cell-orange"><Tag size={16} /></div>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{data.name}</span>
                      </div>
                    </td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--surface)', padding: '2px 8px', borderRadius: 6 }}>{data.slug}</span></td>
                    <td>
                      <span className={`badge ${data.status === 'active' ? 'badge-success' : 'badge-error'}`}>
                        {data.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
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
        title={editingBrand ? "Edit Brand" : "Add New Brand"}
      >
        <form onSubmit={handleSubmit} className="brand-form">
          <Input
            label="Brand Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter brand name"
            required
          />
          <label>Status</label>
          <select
            className="brand-select"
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
              {editingBrand ? "Update" : "Add"} Brand
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Brands;
