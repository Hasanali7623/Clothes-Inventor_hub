import React, { useEffect, useState } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Package, 
  Tag, 
  Layers, 
  Briefcase, 
  Smartphone, 
  ArrowRight,
  ChevronDown,
  Info,
  Box,
  IndianRupee,
  Activity,
  X
} from "lucide-react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import ProductService from "../functions/product";
import { Brand, Category, Product, ProductVariant } from "../types/index";
import CategoryService from "../functions/category";
import BrandService from "../functions/brand";
import SubCategoryService from "../functions/subCategory";
import Alert from "../components/common/Alert";
import { useModal } from "../context/ModalContext";
import { useSearchParams } from "react-router-dom";

const Products: React.FC = () => {
  const { triggerAddModal, setTriggerAddModal } = useModal();
  const [searchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(
    new Set()
  );

  const [isVariantEditMode, setIsVariantEditMode] = useState(false);
  const [editingVariantIndex, setEditingVariantIndex] = useState<number | null>(
    null
  );

  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setAllCategories] = useState<Category[] | any[]>([]);
  const [subcategories, setSubcategories] = useState<Category[] | any[]>([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState<Category[] | any[]>([]);
  const [allBrand, setAllBrand] = useState<Brand[] | any[]>([]);
  const [productName, setProductName] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const resetForm = () => {
    setProductName("");
    setSelectedCategory("");
    setSelectedSubcategory("");
    setSelectedBrand("");
    setVariants([{ id: "", size: "", color: "", price: "", stock_qty: "" }]);
    setFilteredSubcategories([]);
    setIsEditMode(false);
    setEditingProductId(null);
    setIsVariantEditMode(false);
    setEditingVariantIndex(null);
    setSelectedProduct(null);
    setIsAddModalOpen(false);
  };

  useEffect(() => {
    if (triggerAddModal) {
      setIsAddModalOpen(true);
      if (setTriggerAddModal) setTriggerAddModal(false);
    }
  }, [triggerAddModal]);

  useEffect(() => {
    const search = searchParams.get("search");
    if (search !== null) {
      setSearchTerm(search);
    }
  }, [searchParams]);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [alert]);

  type Variants = {
    id?: string;
    size: string;
    color: string;
    price: any;
    stock_qty: any;
  };
  const [variants, setVariants] = useState<Variants[]>([
    { id: "", size: "", color: "", price: "", stock_qty: "" },
  ]);

  const fetchAllProducts = async () => {
    try {
      const result = await ProductService.getAllProducts();
      setProducts(result);
    } catch (error) {
      // Failed to fetch products
    }
  };

  const fetchCategories = async () => {
    try {
      const categories = await CategoryService.getAllCategories();
      setAllCategories(categories || []);
    } catch (error) {
      setAllCategories([]);
    }
  };

  const getAllBrands = async () => {
    try {
      const brands = await BrandService.getAllBrand();
      setAllBrand(brands || []);
    } catch (error) {
      setAllBrand([]);
    }
  };

  const getAllSubCategories = async () => {
    try {
      const subCategories = await SubCategoryService.getAllSubCategories();
      setSubcategories(subCategories || []);
    } catch (error) {
      setSubcategories([]);
    }
  };

  useEffect(() => {
    fetchAllProducts();
    fetchCategories();
    getAllBrands();
    getAllSubCategories();
  }, []);

  useEffect(() => {
    const fetchSubcategoriesByCategory = async () => {
      if (selectedCategory) {
        try {
          const filtered = await SubCategoryService.getSubCategoriesByCategory(selectedCategory);
          setFilteredSubcategories(filtered);
        } catch (error) {
          setFilteredSubcategories([]);
        }
      } else {
        setFilteredSubcategories([]);
      }
      setSelectedSubcategory("");
    };

    fetchSubcategoriesByCategory();
  }, [selectedCategory]);

  const filteredProducts = Array.isArray(products)
    ? products.filter((product) => {
      const productPrices = product.variants.map((v: any) => v.price);
      const lowest = Math.min(...productPrices);
      const highest = Math.max(...productPrices);

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.subCategoryId
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (categories || [])
          .find((c) => c.id === product.categoryId)
          ?.name.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (allBrand || [])
          .find((b) => b.id === product.brandId)
          ?.name.toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesCategory = selectedCategory
        ? product.categoryId.toString() === selectedCategory
        : true;

      const matchesBrand = selectedBrand
        ? product.brandId.toString() === selectedBrand
        : true;

      const matchesMinPrice = minPrice
        ? lowest >= parseFloat(minPrice)
        : true;
      const matchesMaxPrice = maxPrice
        ? highest <= parseFloat(maxPrice)
        : true;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    })
    : [];

  const toggleProductExpansion = (productId: string) => {
    const newExpanded = new Set(expandedProducts);
    newExpanded.has(productId)
      ? newExpanded.delete(productId)
      : newExpanded.add(productId);
    setExpandedProducts(newExpanded);
  };

  const getTotalStock = (variants: any[]) => {
    return variants.reduce((sum, variant) => sum + variant.stock_qty, 0);
  };

  const getLowestPrice = (variants: any[]) => {
    return Math.min(...variants.map((v) => v.price));
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      { id: "", size: "", color: "", price: "", stock_qty: "" },
    ]);
  };

  const handleVariantChange = (
    index: number,
    key: keyof ProductVariant,
    value: any
  ) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      return updated;
    });
  };

  const handleRemoveVariant = (index: number) => {
    const updated = variants.filter((_, i) => i !== index);
    setVariants(updated);
  };

  const handleDeleteProduct = async (productId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product and all its variants?"
    );
    if (!confirmDelete) return;

    const result = await ProductService.deleteProductWithVariants(productId);

    if (result.success) {
      setAlert({ type: "success", message: "Product deleted successfully." });
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } else {
      setAlert({
        type: "error",
        message: `Failed to delete product: ${result.message}`,
      });
    }
  };

  const handleDeleteVariant = async (variantId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this variant?"
    );
    if (!confirmDelete) return;

    const result = await ProductService.deleteProductVariant(variantId);

    if (result.success) {
      setVariants((prev) => prev.filter((v) => v.id !== variantId));
      setAlert({ type: "success", message: "Variant deleted successfully." });
    } else {
      setAlert({
        type: "error",
        message: `Failed to delete variant: ${result.message}`,
      });
    }
    fetchAllProducts();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!productName.trim()) {
      setAlert({ type: "error", message: "Product name is required" });
      return;
    }

    if (!selectedCategory) {
      setAlert({ type: "error", message: "Please select a category" });
      return;
    }

    if (!selectedSubcategory) {
      setAlert({ type: "error", message: "Please select a subcategory" });
      return;
    }

    if (!selectedBrand) {
      setAlert({ type: "error", message: "Please select a brand" });
      return;
    }

    const validVariants = variants.filter(
      (variant) =>
        variant.size.trim() &&
        variant.color.trim() &&
        variant.price !== "" &&
        variant.stock_qty !== ""
    );

    if (validVariants.length === 0) {
      setAlert({ type: "error", message: "At least one variant is required" });
      return;
    }

    const productData: Product = {
      id: "",
      name: productName,
      categoryId: selectedCategory,
      subCategoryId: selectedSubcategory,
      brandId: selectedBrand,
      variants: validVariants.map((variant) => ({
        id: variant.id || "",
        size: variant.size,
        color: variant.color,
        price: Number(variant.price),
        stock_qty: Number(variant.stock_qty),
        barcode: "",
      })),
    };

    try {
      if (isEditMode && editingProductId) {
        const result = await ProductService.updateProductWithVariants(
          editingProductId,
          productData,
          validVariants
        );

        if (result.success) {
          setAlert({ type: "success", message: "Product updated successfully" });
          fetchAllProducts();
          resetForm();
        } else {
          setAlert({ type: "error", message: result.message });
        }
      } else {
        const result = await ProductService.createProductWithVariants(productData);

        if (result.success) {
          setAlert({ type: "success", message: "Product added successfully" });
          fetchAllProducts();
          resetForm();
        } else {
          setAlert({ type: "error", message: result.message });
        }
      }
    } catch (err: any) {
      setAlert({ type: "error", message: err.message || "Failed to submit product" });
    }
  };

  const handleEditProduct = (product: Product) => {
    setProductName(product.name);
    setSelectedCategory(product.categoryId);
    setSelectedSubcategory(product.subCategoryId);
    setSelectedBrand(product.brandId);
    setVariants(
      product.variants.map((variant) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        price: variant.price.toString(),
        stock_qty: variant.stock_qty.toString(),
      }))
    );
    setEditingProductId(product.id);
    setIsEditMode(true);
    setIsAddModalOpen(true);
  };

  const handleUpdateVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVariantIndex === null) return;

    const variant = variants[editingVariantIndex];
    if (!variant.size.trim() || !variant.color.trim() || !variant.price || !variant.stock_qty) {
      setAlert({ type: "error", message: "All variant fields are required" });
      return;
    }

    try {
      const result = await ProductService.updateVariant(variant.id!, {
        size: variant.size,
        color: variant.color,
        price: Number(variant.price),
        stock_qty: Number(variant.stock_qty),
      });

      if (result.success) {
        setAlert({ type: "success", message: "Variant updated successfully" });
        fetchAllProducts();
        resetForm();
      } else {
        setAlert({ type: "error", message: result.message });
      }
    } catch (err: any) {
      setAlert({ type: "error", message: err.message || "Failed to update variant" });
    }
  };

  const variantList =
    isVariantEditMode &&
      editingVariantIndex !== null &&
      variants[editingVariantIndex] !== undefined
      ? [variants[editingVariantIndex]]
      : variants;

  const handleEditVariant = (product: Product, variantId: number) => {
    setProductName(product.name);
    setSelectedCategory(product.categoryId);
    setSelectedSubcategory(product.subCategoryId);
    setSelectedBrand(product.brandId);
    setVariants(product.variants.map(v => ({
      ...v,
      price: v.price.toString(),
      stock_qty: v.stock_qty.toString()
    })));
    setEditingVariantIndex(variantId);
    setIsVariantEditMode(true);
    setIsAddModalOpen(true);
  };

  const isModalVisible = isAddModalOpen || isEditMode || isVariantEditMode;

  return (
    <div className="w-full relative overflow-hidden font-sans" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-primary)' }}>
      {/* Background decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none z-0" />
      
      <div className="relative z-10 p-6 sm:p-10 w-full">
      <div className="products-header-card" style={{ 
        marginBottom: '2rem', 
        background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', 
        color: '#fff', 
        borderRadius: '24px', 
        padding: '2.5rem', 
        boxShadow: '0 10px 30px -5px rgba(99, 102, 241, 0.4)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '300px', height: '300px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', filter: 'blur(40px)' }}></div>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2em' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '12px' }}>
                <Box size={24} />
              </div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-1.5px' }}>Products Catalog</h1>
            </div>
            <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', fontWeight: 400, margin: 0 }}>Manage and organize your clothing inventory with ease.</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)} 
            style={{ 
              background: '#fff', 
              color: '#4338ca', 
              border: 'none', 
              padding: '1rem 2rem', 
              borderRadius: '16px', 
              fontWeight: 700, 
              fontSize: '1rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            <Plus size={20} strokeWidth={3} />
            Create New Product
          </button>
        </div>
      </div>

      <div className="products-controls" style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '1.5rem', 
        alignItems: 'center', 
        marginBottom: '2rem',
        background: 'var(--surface-card)',
        padding: '1.25rem',
        borderRadius: '20px',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
      }}>
        <div style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
          <input
            type="text"
            placeholder="Search by name, category, or brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '0.875rem 1rem 0.875rem 3.25rem', 
              borderRadius: '14px', 
              border: '1px solid var(--border)', 
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              fontSize: '0.95rem'
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.875rem 1.25rem', 
              borderRadius: '14px', 
              border: '1px solid var(--border)', 
              background: isFilterOpen ? 'var(--primary-50)' : 'var(--surface)',
              color: isFilterOpen ? 'var(--primary-600)' : 'var(--text-secondary)',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Filter size={18} />
            Filters
            <ChevronDown size={16} style={{ transform: isFilterOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
          </button>
        </div>
        
        {isFilterOpen && (
          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '0.5rem', padding: '1rem', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <select className="saas-form-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="saas-form-select" value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}>
              <option value="">All Brands</option>
              {allBrand.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <input type="number" className="saas-form-select" placeholder="Min Price" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
            <input type="number" className="saas-form-select" placeholder="Max Price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
          </div>
        )}
      </div>

      <div className="page-content">
        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}
        <div className="products-table-card" style={{ 
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.04)', 
          borderRadius: '24px', 
          background: 'var(--surface-card)', 
          overflow: 'hidden',
          border: '1px solid var(--border)'
        }}>
          <table className="products-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'left', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Product</th>
                <th style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'left', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Details</th>
                <th style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'left', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Inventory</th>
                <th style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'left', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pricing</th>
                <th style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product, idx) => (
                <React.Fragment key={product.id}>
                  <tr
                    className="product-row"
                    style={{
                      background: idx % 2 === 0 ? 'var(--surface-card)' : 'var(--surface)',
                      transition: 'all 0.2s ease',
                      borderBottom: '1px solid var(--border)'
                    }}
                  >
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '16px',
                          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#4338ca',
                          boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                        }}>
                          <Package size={28} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '4px' }}>{product.name}</div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: 700, background: 'var(--surface)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                              ID: {product.id.slice(0, 8)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Tag size={14} color="#6366f1" />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {(categories || []).find(c => c.id === product.categoryId)?.name || "N/A"}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Briefcase size={14} color="#10b981" />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {(allBrand || []).find(b => b.id === product.brandId)?.name || "N/A"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: getTotalStock(product.variants) <= 10 ? '#ef4444' : '#10b981' }}></div>
                          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{getTotalStock(product.variants)} Units</span>
                        </div>
                        <button 
                          onClick={() => toggleProductExpansion(product.id)}
                          style={{ background: 'transparent', border: 'none', color: '#6366f1', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', padding: 0 }}
                        >
                          <Eye size={12} /> {product.variants.length} Variants View
                        </button>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>From</span>
                        ₹{getLowestPrice(product.variants).toLocaleString()}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                        <button
                          onClick={() => handleEditProduct(product)}
                          style={{ padding: '10px', borderRadius: '14px', border: '1px solid var(--border)', background: 'var(--surface)', color: '#6366f1', cursor: 'pointer', transition: 'all 0.2s' }}
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          style={{ padding: '10px', borderRadius: '14px', border: '1px solid #fee2e2', background: 'var(--surface)', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s' }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedProducts.has(product.id) && (
                    <tr>
                      <td colSpan={5} style={{ padding: '1.5rem', background: 'var(--surface)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
                          {product.variants.map((variant: any) => (
                            <div key={variant.id} style={{ background: 'var(--surface-card)', padding: '1.25rem', borderRadius: '20px', border: '1px solid var(--border)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <span style={{ padding: '4px 10px', background: 'var(--surface)', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>{variant.size}</span>
                                  <span style={{ padding: '4px 10px', background: 'var(--surface)', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>{variant.color}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                  <button onClick={() => handleEditVariant(product, product.variants.findIndex(v => v.id === variant.id))} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><Edit size={14} /></button>
                                  <button onClick={() => handleDeleteVariant(variant.id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', opacity: 0.6, cursor: 'pointer' }}><Trash2 size={14} /></button>
                                </div>
                              </div>
                              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '4px' }}>₹{variant.price.toLocaleString()}</div>
                              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: variant.stock_qty <= 5 ? '#ef4444' : 'var(--text-muted)' }}>Stock: {variant.stock_qty} Units</div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalVisible && (
        <Modal
          isOpen={isModalVisible}
          onClose={resetForm}
          title=""
          size="lg"
        >
          <div style={{ margin: '-1.5rem', background: 'var(--surface-card)', borderRadius: '24px', overflow: 'hidden' }}>
            <div style={{ 
              padding: '2rem', 
              background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', 
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '16px' }}>
                  {isVariantEditMode ? <Layers size={28} /> : <Box size={28} />}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
                    {isVariantEditMode ? "Modify Variant" : isEditMode ? "Edit Product" : "Create Product"}
                  </h2>
                </div>
              </div>
              <button 
                type="button"
                onClick={resetForm}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px', borderRadius: '12px', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={isVariantEditMode ? handleUpdateVariant : handleAddProduct} style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <Info size={18} color="#6366f1" />
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>General Info</h3>
                </div>
                
                <Input
                  label="Product Name"
                  required
                  disabled={isVariantEditMode}
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  icon={<Tag size={18} />}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                  <div className="saas-form-group">
                    <label className="saas-form-label" style={{ fontWeight: 600 }}>Category</label>
                    <div style={{ position: 'relative' }}>
                      <Layers style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                      <select
                        className="saas-form-select"
                        style={{ paddingLeft: '2.75rem', height: '44px', width: '100%' }}
                        required
                        disabled={isVariantEditMode}
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                      >
                        <option value="" disabled>Select Category</option>
                        {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="saas-form-group">
                    <label className="saas-form-label" style={{ fontWeight: 600 }}>Brand</label>
                    <div style={{ position: 'relative' }}>
                      <Briefcase style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                      <select
                        className="saas-form-select"
                        style={{ paddingLeft: '2.75rem', height: '44px', width: '100%' }}
                        required
                        disabled={isVariantEditMode}
                        value={selectedBrand}
                        onChange={(e) => setSelectedBrand(e.target.value)}
                      >
                        <option value="" disabled>Select Brand</option>
                        {allBrand.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                  <label className="saas-form-label" style={{ fontWeight: 600 }}>Sub Category</label>
                  <div style={{ position: 'relative' }}>
                    <Tag style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                    <select
                      className="saas-form-select"
                      style={{ paddingLeft: '2.75rem', height: '44px', width: '100%' }}
                      required
                      disabled={isVariantEditMode || !selectedCategory}
                      value={selectedSubcategory}
                      onChange={(e) => setSelectedSubcategory(e.target.value)}
                    >
                      <option value="" disabled>{selectedCategory ? "Choose a sub-category" : "Select category first"}</option>
                      {filteredSubcategories.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--surface)', margin: '0 -2rem', padding: '2rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Inventory Variants</h3>
                  {!isVariantEditMode && (
                    <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
                      <Plus size={14} /> Add Variant
                    </Button>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {variantList.map((variant, index) => {
                    const actualIndex = isVariantEditMode ? editingVariantIndex! : index;
                    return (
                      <div key={index} style={{ background: 'var(--surface-card)', padding: '1.5rem', borderRadius: '20px', border: '1px solid var(--border)', position: 'relative' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                          <Input
                            label="Size"
                            required
                            value={variant.size}
                            onChange={(e) => handleVariantChange(actualIndex, "size", e.target.value)}
                            icon={<Smartphone size={16} />}
                          />
                          <Input
                            label="Color"
                            required
                            value={variant.color}
                            onChange={(e) => handleVariantChange(actualIndex, "color", e.target.value)}
                            icon={<Tag size={16} />}
                          />
                          <Input
                            label="Price"
                            type="number"
                            required
                            value={variant.price}
                            onChange={(e) => handleVariantChange(actualIndex, "price", e.target.value)}
                            icon={<IndianRupee size={16} />}
                          />
                          <Input
                            label="Stock"
                            type="number"
                            required
                            value={variant.stock_qty}
                            onChange={(e) => handleVariantChange(actualIndex, "stock_qty", e.target.value)}
                            icon={<Activity size={16} />}
                          />
                        </div>
                        {!isVariantEditMode && variants.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => handleRemoveVariant(index)}
                            style={{ position: 'absolute', top: '-10px', right: '-10px', width: '28px', height: '28px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', cursor: 'pointer' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2.5rem' }}>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={resetForm}
                  style={{ padding: '0.875rem 2rem', borderRadius: '14px' }}
                >
                  Discard
                </Button>
                <Button 
                  type="submit"
                  style={{ 
                    padding: '0.875rem 2.5rem', 
                    borderRadius: '14px', 
                    background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', 
                    color: '#fff', 
                    fontWeight: 700, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem'
                  }}
                >
                  {isVariantEditMode ? "Save Changes" : isEditMode ? "Update" : "Add Product"}
                  <ArrowRight size={18} />
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      )}
      </div>
    </div>
  );
};

export default Products;
