'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { AdminLayout, adminToast } from '@/components/admin/AdminLayout';
import {
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Upload,
  Check,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AdminProduct, AdminSubmenu } from '@/lib/adminData';

function AdminProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Query Params & Filtering State
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc'
  );
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  // Data State
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Array<{ name: string; slug: string }>>([]);
  const [submenus, setSubmenus] = useState<AdminSubmenu[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Inline Stock Edit State
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [inlineStockVal, setInlineStockVal] = useState<number>(0);
  const [savingStockId, setSavingStockId] = useState<string | null>(null);

  // Add / Edit Modal Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formDirty, setFormDirty] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [formId, setFormId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formSubmenuId, setFormSubmenuId] = useState('');
  const [formPrice, setFormPrice] = useState<number | string>('');
  const [formDiscountPrice, setFormDiscountPrice] = useState<number | string>('');
  const [formStock, setFormStock] = useState<number>(1);
  const [formFabric, setFormFabric] = useState('100% Pure Mulberry Silk Mark Certified');
  const [formColor, setFormColor] = useState('Royal Crimson & Gold');
  const [formTags, setFormTags] = useState('Pure Silk Mark, Bridal, Korvai');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'hidden'>('active');
  const [formIsJustArrived, setFormIsJustArrived] = useState(false);
  const [formIsFeatured, setFormIsFeatured] = useState(false);
  const [formImages, setFormImages] = useState<string[]>([]);

  // Filter submenus for the selected category in the drawer form
  const currentCategorySlug = React.useMemo(() => {
    const found = categories.find((c) => c.name.toLowerCase() === formCategory.toLowerCase());
    return found ? found.slug.toLowerCase() : formCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }, [categories, formCategory]);

  const currentCategorySubmenus = React.useMemo(() => {
    return submenus.filter((s) => {
      const catId = (s.categoryId || '').toLowerCase();
      return (
        catId === currentCategorySlug ||
        catId.replace(/-/g, '') === currentCategorySlug.replace(/-/g, '') ||
        (s.categoryName && s.categoryName.toLowerCase() === formCategory.toLowerCase())
      );
    });
  }, [submenus, currentCategorySlug, formCategory]);

  // Delete Confirmation Modal
  const [deleteCandidate, setDeleteCandidate] = useState<AdminProduct | null>(null);

  // Debounced Search Synchronization with URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (searchTerm) params.set('q', searchTerm);
      else params.delete('q');

      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      else params.delete('category');

      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);
      params.set('page', String(page));

      router.replace(`/admin/products?${params.toString()}`);
      fetchProducts();
    }, 280);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, sortBy, sortOrder, page, router]);

  // Fetch Products Handler
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: searchTerm,
        category: selectedCategory,
        sortBy,
        sortOrder,
        page: String(page),
        limit: '10',
      });
      const res = await fetch(`/api/admin/products?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setProducts(json.products || []);
        setTotalProducts(json.total || 0);
        setTotalPages(json.totalPages || 1);
        if (json.categories) setCategories(json.categories);
        if (json.submenus) setSubmenus(json.submenus);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory, sortBy, sortOrder, page]);

  // Inline Stock Save
  const handleSaveInlineStock = async (product: AdminProduct) => {
    if (inlineStockVal === product.stock) {
      setEditingStockId(null);
      return;
    }

    setSavingStockId(product.id);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: product.id,
          stock: inlineStockVal,
        }),
      });

      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, stock: inlineStockVal } : p))
        );
        adminToast.success(`Stock for ${product.sku} updated to ${inlineStockVal}`);
      } else {
        adminToast.error('Failed to update stock');
      }
    } catch (e) {
      adminToast.error('Network error updating stock');
    } finally {
      setSavingStockId(null);
      setEditingStockId(null);
    }
  };

  // Open Add Product Drawer
  const openAddDrawer = () => {
    setIsEditing(false);
    setFormId('');
    setFormTitle('');
    setFormSku('');
    setFormCategory(categories[0]?.name || 'BRIDAL');
    setFormSubmenuId('');
    setFormPrice('');
    setFormDiscountPrice('');
    setFormStock(5);
    setFormFabric('100% Pure Mulberry Silk Mark Certified');
    setFormColor('Bridal Crimson & Tested Zari');
    setFormTags('Pure Silk Mark, Bridal, Korvai');
    setFormDescription('Authentic pure silk drape meticulously handcrafted by master weavers.');
    setFormStatus('active');
    setFormIsJustArrived(true);
    setFormIsFeatured(false);
    setFormImages(['/assets/images/categories/bridal-collection.jpg']);
    setFormDirty(false);
    setIsDrawerOpen(true);
  };

  // Open Edit Product Drawer
  const openEditDrawer = (product: AdminProduct) => {
    setIsEditing(true);
    setFormId(product.id);
    setFormTitle(product.title);
    setFormSku(product.sku);
    setFormCategory(product.category);
    setFormSubmenuId(product.submenuId || '');
    setFormPrice(product.rawPrice);
    setFormDiscountPrice(product.rawDiscountPrice || '');
    setFormStock(product.stock);
    setFormFabric(product.fabric || 'Pure Mulberry Silk');
    setFormColor(product.color || 'Regal Hue');
    setFormTags(product.tags ? product.tags.join(', ') : '');
    setFormDescription(product.description || '');
    setFormStatus(product.status);
    setFormIsJustArrived(product.isJustArrived);
    setFormIsFeatured(product.isFeatured);
    setFormImages(product.images || []);
    setFormDirty(false);
    setIsDrawerOpen(true);
  };

  // Close Drawer with Unsaved Changes Confirmation
  const handleCloseDrawer = () => {
    if (formDirty) {
      if (!window.confirm('Discard unsaved changes to this product?')) {
        return;
      }
    }
    setIsDrawerOpen(false);
  };

  // Image Upload Handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const json = await res.json();
          setFormImages((prev) => [...prev, json.url]);
          setFormDirty(true);
          adminToast.success(`Image ${file.name} uploaded`);
        } else {
          adminToast.error('Upload failed');
        }
      } catch (err) {
        adminToast.error('Upload error');
      }
    }
  };

  // Submit Drawer Form
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const selectedSubmenu = submenus.find((s) => s.id === formSubmenuId);

    const payload = {
      id: formId,
      title: formTitle,
      sku: formSku,
      category: formCategory,
      submenuId: formSubmenuId || undefined,
      submenuTitle: selectedSubmenu ? selectedSubmenu.title : undefined,
      price: formPrice,
      discountPrice: formDiscountPrice,
      stock: formStock,
      fabric: formFabric,
      color: formColor,
      tags: formTags.split(',').map((t) => t.trim()).filter(Boolean),
      description: formDescription,
      status: formStatus,
      isJustArrived: formIsJustArrived,
      isFeatured: formIsFeatured,
      images: formImages.length > 0 ? formImages : ['/assets/images/categories/bridal-collection.jpg'],
    };

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        adminToast.success(isEditing ? 'Product updated successfully' : 'New product created');
        setIsDrawerOpen(false);
        fetchProducts();
      } else {
        const data = await res.json();
        adminToast.error(data.error || 'Failed to save product');
      }
    } catch (err) {
      adminToast.error('Error saving product');
    } finally {
      setSubmitting(false);
    }
  };

  // Soft Delete with 5-Second Undo Toast
  const executeDelete = async (product: AdminProduct) => {
    try {
      const res = await fetch(`/api/admin/products?id=${product.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        // Remove locally
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        setTotalProducts((t) => Math.max(0, t - 1));
        setDeleteCandidate(null);

        // Show undoable toast
        adminToast.undoable(
          `Product "${product.title}" moved to trash`,
          async () => {
            const undoRes = await fetch(`/api/admin/products?id=${product.id}&action=undo`, {
              method: 'DELETE',
            });
            if (undoRes.ok) {
              adminToast.success(`Restored "${product.title}"`);
              fetchProducts();
            }
          },
          6000
        );
      } else {
        adminToast.error('Failed to delete product');
      }
    } catch {
      adminToast.error('Delete operation failed');
    }
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-[24px] border border-[#EDE6DD] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#5A0F1E]" />
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                PRODUCT CATALOG REPOSITORY
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] tracking-tight">
              Manage Silk Sarees ({totalProducts})
            </h1>
            <p className="text-xs text-[#5C554D] mt-0.5">
              Filter by weave taxonomy, adjust live stock, and manage luxury specifications.
            </p>
          </div>

          <button
            onClick={openAddDrawer}
            type="button"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-[0_4px_14px_rgba(90,15,30,0.18)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[1.8]" />
            <span>Add New Silk Saree</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-[22px] border border-[#EDE6DD] p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7C7267]">
              <Search className="w-4 h-4 stroke-[1.8]" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, SKU, or tag (e.g. Maharani, SNH-BRI)..."
              className="w-full pl-10 pr-4 py-2 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-sans text-[#1A1A1A] placeholder-[#7C7267]/60 focus:outline-none focus:border-[#5A0F1E] focus:bg-white focus:ring-1 focus:ring-[#5A0F1E] transition-all"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FAF6F1] border border-[#EDE6DD]">
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-lg text-[11px] font-heading font-medium tracking-wider uppercase transition-colors whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#5A0F1E] text-white font-bold'
                    : 'text-[#5C554D] hover:text-[#1A1A1A]'
                }`}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => {
                    setSelectedCategory(c.slug);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-heading font-medium tracking-wider uppercase transition-colors whitespace-nowrap ${
                    selectedCategory === c.slug
                      ? 'bg-[#5A0F1E] text-white font-bold'
                      : 'text-[#5C554D] hover:text-[#1A1A1A]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-[26px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6F1]/70 border-b border-[#EDE6DD] text-[10px] font-heading uppercase tracking-[0.1em] text-[#5C554D]">
                <tr>
                  <th
                    onClick={() => handleSort('title')}
                    className="py-3.5 px-5 cursor-pointer hover:text-[#5A0F1E] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Product Details</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th
                    onClick={() => handleSort('price')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#5A0F1E] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Price</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('stock')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#5A0F1E] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Stock (Click to Edit)</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('status')}
                    className="py-3.5 px-4 cursor-pointer hover:text-[#5A0F1E] select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE6DD]/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-[#7C7267]">
                      <div className="w-6 h-6 border-2 border-[#5A0F1E]/20 border-t-[#5A0F1E] rounded-full animate-spin mx-auto mb-2" />
                      Loading catalog repository...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-[#7C7267]">
                      No products matched your search or category filter.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const isLowStock = p.stock <= 3;
                    const isEditingStock = editingStockId === p.id;

                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-[#FAF6F1]/50 transition-colors group"
                      >
                        {/* Thumbnail & Title */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="relative w-[40px] h-[52px] rounded-lg overflow-hidden border border-[#EDE6DD] bg-[#FAF6F1] shrink-0">
                              <Image
                                src={p.images?.[0] || '/assets/images/categories/bridal-collection.jpg'}
                                alt={p.title}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 max-w-[260px]">
                              <p className="font-heading font-semibold text-[#1A1A1A] truncate text-xs">
                                {p.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-[#7C7267] font-sans">
                                  {p.fabric || 'Pure Mulberry Silk'}
                                </span>
                                {p.isJustArrived && (
                                  <span className="text-[8px] bg-[#5A0F1E] text-white px-1.5 rounded-full font-bold uppercase">
                                    New
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* SKU */}
                        <td className="py-3.5 px-4 font-mono text-[11px] text-[#5C554D]">
                          {p.sku}
                        </td>

                        {/* Category & Submenu */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col items-start gap-1">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF6F1] border border-[#EDE6DD] text-[9.5px] font-heading font-bold uppercase tracking-wider text-[#5A0F1E]">
                              {p.category}
                            </span>
                            {p.submenuTitle && (
                              <span className="text-[10px] text-[#7C7267] font-medium truncate max-w-[150px]" title={p.submenuTitle}>
                                ↳ {p.submenuTitle}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-4">
                          <div className="font-heading font-bold text-[#1A1A1A]">
                            {p.price}
                          </div>
                          {p.discountPrice && (
                            <span className="text-[10px] text-emerald-700 font-semibold">
                              Sale: {p.discountPrice}
                            </span>
                          )}
                        </td>

                        {/* Inline Stock Editing */}
                        <td className="py-3.5 px-4">
                          {isEditingStock ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                autoFocus
                                min="0"
                                value={inlineStockVal}
                                onChange={(e) => setInlineStockVal(parseInt(e.target.value, 10) || 0)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveInlineStock(p);
                                  if (e.key === 'Escape') setEditingStockId(null);
                                }}
                                className="w-16 px-2 py-1 bg-white border-2 border-[#5A0F1E] rounded-lg text-xs font-bold text-center focus:outline-none"
                              />
                              <button
                                onClick={() => handleSaveInlineStock(p)}
                                title="Save (Enter)"
                                className="p-1 rounded-md bg-[#5A0F1E] text-white hover:bg-[#430B16]"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingStockId(null)}
                                title="Cancel (Esc)"
                                className="p-1 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingStockId(p.id);
                                setInlineStockVal(p.stock);
                              }}
                              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[#FAF6F1] border border-transparent hover:border-[#EDE6DD] transition-all cursor-pointer group/stock"
                              title="Click to edit stock quantity"
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isLowStock ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                                }`}
                              />
                              <span
                                className={`font-semibold ${
                                  isLowStock ? 'text-rose-600 font-bold' : 'text-[#1A1A1A]'
                                }`}
                              >
                                {p.stock}
                              </span>
                              <Edit2 className="w-3 h-3 text-[#7C7267] opacity-0 group-hover/stock:opacity-100 transition-opacity ml-1" />
                            </button>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-heading font-bold uppercase tracking-wider ${
                              p.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditDrawer(p)}
                              title="Edit product details"
                              className="p-1.5 rounded-lg text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors"
                            >
                              <Edit2 className="w-4 h-4 stroke-[1.8]" />
                            </button>

                            <button
                              onClick={() => setDeleteCandidate(p)}
                              title="Delete product"
                              className="p-1.5 rounded-lg text-[#5C554D] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 stroke-[1.8]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-[#EDE6DD] bg-[#FAF6F1]/40 flex items-center justify-between">
            <span className="text-xs text-[#7C7267]">
              Showing page <strong className="text-[#1A1A1A]">{page}</strong> of{' '}
              <strong className="text-[#1A1A1A]">{totalPages}</strong> ({totalProducts} total silk SKUs)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl border border-[#EDE6DD] bg-white text-[#5C554D] hover:bg-[#FAF6F1] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-xl border border-[#EDE6DD] bg-white text-[#5C554D] hover:bg-[#FAF6F1] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="max-w-md w-full bg-white rounded-[24px] border border-[#EDE6DD] p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[1.8]" />
            </div>
            <h3 className="text-base font-heading font-bold text-[#1A1A1A] tracking-tight">
              Move Saree to Trash?
            </h3>
            <p className="text-xs text-[#5C554D] mt-2 leading-relaxed">
              Are you sure you want to soft-delete <strong>&ldquo;{deleteCandidate.title}&rdquo;</strong> [{deleteCandidate.sku}]? You can restore it immediately using the floating Undo prompt.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteCandidate(null)}
                className="px-4 py-2 rounded-xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:bg-[#FAF6F1]"
              >
                Cancel
              </button>
              <button
                onClick={() => executeDelete(deleteCandidate)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-heading font-bold uppercase tracking-wider shadow-sm"
              >
                Move to Trash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-in Add / Edit Modal Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250 border-l border-[#EDE6DD]">
            {/* Drawer Header */}
            <div className="p-5 sm:p-6 border-b border-[#EDE6DD] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                  {isEditing ? 'CATALOG MODIFICATION' : 'NEW WEAVE REGISTRATION'}
                </span>
                <h2 className="text-lg font-heading font-bold text-[#1A1A1A]">
                  {isEditing ? 'Edit Silk Saree' : 'Add New Handloom Saree'}
                </h2>
              </div>
              <button
                onClick={handleCloseDrawer}
                className="p-2 rounded-xl text-[#7C7267] hover:text-[#1A1A1A] hover:bg-[#FAF6F1]"
              >
                <X className="w-5 h-5 stroke-[1.8]" />
              </button>
            </div>

            {/* Drawer Body Form */}
            <form
              id="product-form"
              onSubmit={handleSubmitForm}
              onChange={() => setFormDirty(true)}
              className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4"
            >
              {/* Title */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Maharani Bridal Korvai Silk Saree"
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                />
              </div>

              {/* SKU & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="Auto-generated if empty"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-mono text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => {
                      setFormCategory(e.target.value);
                      setFormSubmenuId('');
                    }}
                    className="w-full px-3 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-heading uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sub Menu Selection */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Sub Menu (Collection)
                </label>
                <select
                  value={formSubmenuId}
                  onChange={(e) => setFormSubmenuId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-heading text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                >
                  <option value="">— Select Submenu (Optional) —</option>
                  {currentCategorySubmenus.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#7C7267] mt-1">
                  {currentCategorySubmenus.length > 0
                    ? `${currentCategorySubmenus.length} submenus available under ${formCategory}`
                    : `No submenus created for ${formCategory} yet (add submenus under Admin Menu).`}
                </p>
              </div>

              {/* Price, Discount, Stock */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="35000"
                    className="w-full px-3 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Sale Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formDiscountPrice}
                    onChange={(e) => setFormDiscountPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-semibold text-emerald-700 focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formStock}
                    onChange={(e) => setFormStock(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
              </div>

              {/* Fabric & Color */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Fabric / Material
                  </label>
                  <input
                    type="text"
                    value={formFabric}
                    onChange={(e) => setFormFabric(e.target.value)}
                    placeholder="Pure Mulberry Silk"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                    Primary Color & Zari
                  </label>
                  <input
                    type="text"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    placeholder="Crimson Maroon & Tested Zari"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Editorial Tags (Comma-separated)
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="Pure Silk Mark, Bridal, Korvai, Tested Zari"
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Full Curated Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Meticulously handcrafted on authentic pit looms in Kanchipuram..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white leading-relaxed"
                />
              </div>

              {/* Visibility and Highlights */}
              <div className="p-3.5 rounded-xl bg-[#FAF6F1] border border-[#EDE6DD] flex items-center justify-between">
                <div>
                  <div className="text-xs font-heading font-bold text-[#1A1A1A]">Visibility Status</div>
                  <div className="text-[10px] text-[#7C7267]">Choose whether saree is live in storefront</div>
                </div>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as 'active' | 'hidden')}
                  className="px-3 py-1.5 rounded-lg border border-[#EDE6DD] bg-white text-xs font-heading uppercase text-[#1A1A1A] font-bold"
                >
                  <option value="active">Active (Visible)</option>
                  <option value="hidden">Hidden (Draft)</option>
                </select>
              </div>

              {/* Badges Toggle */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 p-3 rounded-xl border border-[#EDE6DD] bg-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formIsJustArrived}
                    onChange={(e) => setFormIsJustArrived(e.target.checked)}
                    className="w-4 h-4 text-[#5A0F1E] accent-[#5A0F1E]"
                  />
                  <div>
                    <span className="text-xs font-heading font-bold text-[#1A1A1A] block">Just Arrived</span>
                    <span className="text-[10px] text-[#7C7267]">Adds &apos;NEW&apos; badge</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl border border-[#EDE6DD] bg-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formIsFeatured}
                    onChange={(e) => setFormIsFeatured(e.target.checked)}
                    className="w-4 h-4 text-[#5A0F1E] accent-[#5A0F1E]"
                  />
                  <div>
                    <span className="text-xs font-heading font-bold text-[#1A1A1A] block">Featured Saree</span>
                    <span className="text-[10px] text-[#7C7267]">Flagship spotlight</span>
                  </div>
                </label>
              </div>

              {/* Multi-Image Gallery Upload */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1.5">
                  Product Gallery Images
                </label>

                <div className="grid grid-cols-4 gap-2 mb-2">
                  {formImages.map((imgUrl, i) => (
                    <div
                      key={i}
                      className="relative aspect-3/4 rounded-xl border border-[#EDE6DD] overflow-hidden group bg-[#FAF6F1]"
                    >
                      <Image src={imgUrl} alt="Upload preview" fill className="object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormImages(formImages.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-3/4 rounded-xl border-2 border-dashed border-[#EDE6DD] hover:border-[#5A0F1E] flex flex-col items-center justify-center cursor-pointer transition-colors text-center p-2">
                    <Upload className="w-5 h-5 text-[#7C7267] mb-1" />
                    <span className="text-[10px] font-heading text-[#5C554D] uppercase font-bold">
                      Upload
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </form>

            {/* Drawer Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-[#EDE6DD] bg-[#FAF6F1]/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="px-5 py-2.5 rounded-xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:bg-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="product-form"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-[0_4px_14px_rgba(90,15,30,0.2)] transition-all flex items-center gap-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isEditing ? 'Save Changes' : 'Publish Product'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default function AdminProductsPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#FAF6F1]" />}>
      <AdminProductsContent />
    </React.Suspense>
  );
}
