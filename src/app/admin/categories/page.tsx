'use client';
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { AdminLayout, adminToast } from '@/components/admin/AdminLayout';
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  ChevronRight,
  X,
  ArrowLeft,
  Check,
  ImageIcon,
  AlignLeft,
  Tag,
  Package,
} from 'lucide-react';
import type { AdminCategory, AdminSubmenu } from '@/lib/adminData';

type ViewMode =
  | 'main-list'          // Default: show main menu categories
  | 'sub-list'           // Show sub-categories of a selected main category
  | 'add-category'       // Full-page form to add main category
  | 'edit-category'      // Full-page form to edit main category
  | 'add-subcategory'    // Full-page form to add sub-category
  | 'edit-subcategory';  // Full-page form to edit sub-category

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [submenus, setSubmenus] = useState<AdminSubmenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('main-list');
  const [selectedCat, setSelectedCat] = useState<AdminCategory | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Shared form state
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formBadge, setFormBadge] = useState('');
  const [formImage, setFormImage] = useState('');

  // Subcategory extra fields
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formTag, setFormTag] = useState('');

  // Item being edited
  const [editingCat, setEditingCat] = useState<AdminCategory | null>(null);
  const [editingSubmenu, setEditingSubmenu] = useState<AdminSubmenu | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/categories');
      if (res.ok) {
        const json = await res.json();
        setCategories(json.categories || []);
        setSubmenus(json.submenus || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getSubcatsForCat = (catSlug: string) =>
    submenus.filter((s) => s.categoryId === catSlug);

  const resetForm = () => {
    setFormName('');
    setFormDesc('');
    setFormBadge('');
    setFormImage('');
    setFormSubtitle('');
    setFormTag('');
    setImagePreview(null);
    setEditingCat(null);
    setEditingSubmenu(null);
  };

  // Image file upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const json = await res.json();
        setFormImage(json.url);
      } else {
        adminToast.error('Image upload failed');
      }
    } catch {
      adminToast.error('Upload error');
    }
  };

  // Delete handlers
  const handleDeleteCategory = async (cat: AdminCategory) => {
    if (!window.confirm(`Delete main category "${cat.name}"? This will also remove its sub-categories.`)) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${cat.id}&type=category`, { method: 'DELETE' });
      if (res.ok) {
        adminToast.success(`"${cat.name}" deleted`);
        if (selectedCat?.id === cat.id) {
          setViewMode('main-list');
          setSelectedCat(null);
        }
        fetchData();
      } else {
        adminToast.error('Delete failed');
      }
    } catch {
      adminToast.error('Error during deletion');
    }
  };

  const handleDeleteSubmenu = async (sub: AdminSubmenu) => {
    if (!window.confirm(`Delete sub-category "${sub.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${sub.id}&type=submenu`, { method: 'DELETE' });
      if (res.ok) {
        adminToast.success(`"${sub.title}" removed`);
        fetchData();
      } else {
        adminToast.error('Delete failed');
      }
    } catch {
      adminToast.error('Error during deletion');
    }
  };

  // Submit: add or edit Category
  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const isEdit = viewMode === 'edit-category' && editingCat;
    try {
      const payload = {
        type: 'category',
        id: isEdit ? editingCat!.id : undefined,
        name: formName,
        description: formDesc,
        badge: formBadge || undefined,
        image: formImage || undefined,
      };
      const res = await fetch('/api/admin/categories', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        adminToast.success(isEdit ? `"${formName}" updated` : `"${formName}" added to main menu`);
        resetForm();
        setViewMode('main-list');
        fetchData();
      } else {
        const data = await res.json();
        adminToast.error(data.error || 'Failed to save');
      }
    } catch {
      adminToast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  // Submit: add or edit Subcategory
  const handleSubmitSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCat) return;
    setSaving(true);
    const isEdit = viewMode === 'edit-subcategory' && editingSubmenu;
    try {
      const payload = {
        type: 'submenu',
        id: isEdit ? editingSubmenu!.id : undefined,
        categoryId: selectedCat.slug,
        title: formName,
        subtitle: formSubtitle,
        description: formDesc,
        tag: formTag || undefined,
        image: formImage || '/assets/images/categories/bridal-collection.jpg',
      };
      const res = await fetch('/api/admin/categories', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        adminToast.success(isEdit ? `"${formName}" updated` : `Sub-category "${formName}" added`);
        resetForm();
        setViewMode('sub-list');
        fetchData();
      } else {
        const data = await res.json();
        adminToast.error(data.error || 'Failed to save');
      }
    } catch {
      adminToast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // FULL PAGE: ADD / EDIT MAIN CATEGORY
  // =====================================================
  if (viewMode === 'add-category' || viewMode === 'edit-category') {
    const isEdit = viewMode === 'edit-category';
    return (
      <AdminLayout activeCounts={{ categories: categories.length }}>
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Back */}
          <button
            onClick={() => { setViewMode('main-list'); resetForm(); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] hover:border-[#5A0F1E] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.8]" /> Back to Main Menu
          </button>

          <div className="bg-white rounded-[28px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="px-8 py-6 border-b border-[#EDE6DD] bg-[#FAF6F1]/50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F8E7EA] flex items-center justify-center">
                <Layers className="w-5 h-5 text-[#5A0F1E] stroke-[1.8]" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-lg text-[#1A1A1A]">
                  {isEdit ? 'Edit Main Category' : 'Add Main Category'}
                </h1>
                <p className="text-xs text-[#7C7267] mt-0.5">Appears directly in the storefront navigation bar</p>
              </div>
            </div>

            <form onSubmit={handleSubmitCategory} className="p-8 space-y-6">
              {/* Image */}
              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-3">
                  Category Image
                </label>
                <div className="flex gap-5 items-start">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-24 h-24 rounded-2xl overflow-hidden bg-[#FAF6F1] border-2 border-dashed border-[#C9BBAD] hover:border-[#5A0F1E] transition-colors cursor-pointer group shrink-0"
                  >
                    {imagePreview ? (
                      <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9C8E84] group-hover:text-[#5A0F1E] transition-colors">
                        <ImageIcon className="w-6 h-6 stroke-[1.5]" />
                        <span className="text-[9px] font-heading font-bold uppercase tracking-wider mt-1 text-center">Upload</span>
                      </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 rounded-xl border border-[#EDE6DD] hover:border-[#5A0F1E] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] transition-colors">
                      Browse File
                    </button>
                    <input
                      type="text"
                      value={formImage}
                      onChange={(e) => { setFormImage(e.target.value); setImagePreview(e.target.value || null); }}
                      placeholder="Or paste image URL…"
                      className="w-full px-3.5 py-2 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">Category Name *</label>
                  <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. ORGANZA SILK" className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm font-heading uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">Badge (Optional)</label>
                  <input type="text" value={formBadge} onChange={(e) => setFormBadge(e.target.value)} placeholder="NEW, HEIRLOOM…" className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs font-heading uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">Description</label>
                <textarea rows={3} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="Ethereal handwoven drapes with certified pure gold zari borders..." className="w-full px-4 py-3 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm text-[#1A1A1A] leading-relaxed focus:outline-none focus:border-[#5A0F1E] transition-colors resize-none" />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.1em] shadow-sm transition-all disabled:opacity-60">
                  {saving ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : <><Check className="w-3.5 h-3.5 stroke-[2.5]" />{isEdit ? 'Save Changes' : 'Add Category'}</>}
                </button>
                <button type="button" onClick={() => { setViewMode('main-list'); resetForm(); }} className="px-6 py-3 rounded-2xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // =====================================================
  // FULL PAGE: ADD / EDIT SUB-CATEGORY
  // =====================================================
  if (viewMode === 'add-subcategory' || viewMode === 'edit-subcategory') {
    const isEdit = viewMode === 'edit-subcategory';
    return (
      <AdminLayout activeCounts={{ categories: categories.length }}>
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Back breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-heading uppercase tracking-wider text-[#9C8E84]">
            <button onClick={() => { setViewMode('main-list'); resetForm(); }} className="hover:text-[#5A0F1E] transition-colors">Main Menu</button>
            <ChevronRight className="w-3 h-3" />
            <button onClick={() => { setViewMode('sub-list'); resetForm(); }} className="hover:text-[#5A0F1E] transition-colors">{selectedCat?.name}</button>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#5A0F1E] font-bold">{isEdit ? 'Edit' : 'Add'} Sub-Category</span>
          </div>

          <div className="bg-white rounded-[28px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="px-8 py-6 border-b border-[#EDE6DD] bg-[#FAF6F1]/50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F8E7EA] flex items-center justify-center">
                <Package className="w-5 h-5 text-[#5A0F1E] stroke-[1.8]" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-lg text-[#1A1A1A]">
                  {isEdit ? 'Edit Sub-Category' : 'New Sub-Category'}
                </h1>
                <p className="text-xs text-[#7C7267] mt-0.5">
                  Under <strong className="text-[#5A0F1E]">{selectedCat?.name}</strong>
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitSubcategory} className="p-8 space-y-7">
              {/* IMAGE */}
              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-3">
                  <ImageIcon className="w-3 h-3 inline mr-1.5 mb-0.5" />Sub-Category Image
                </label>
                <div className="flex gap-5 items-start">
                  <div onClick={() => fileInputRef.current?.click()} className="relative w-28 h-36 rounded-2xl overflow-hidden bg-[#FAF6F1] border-2 border-dashed border-[#C9BBAD] hover:border-[#5A0F1E] transition-colors cursor-pointer group shrink-0">
                    {imagePreview ? (
                      <><Image src={imagePreview} alt="Preview" fill className="object-cover" /><div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><ImageIcon className="w-5 h-5 text-white" /></div></>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[#9C8E84] group-hover:text-[#5A0F1E] transition-colors"><ImageIcon className="w-6 h-6 stroke-[1.5]" /><span className="text-[9px] font-heading font-bold uppercase tracking-wider text-center">Click to<br />upload</span></div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 rounded-xl border border-[#EDE6DD] hover:border-[#5A0F1E] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] transition-colors">Browse File</button>
                    <div>
                      <label className="block text-[10px] font-heading font-semibold text-[#9C8E84] mb-1 uppercase tracking-wider">Or paste URL</label>
                      <input type="text" value={formImage} onChange={(e) => { setFormImage(e.target.value); setImagePreview(e.target.value || null); }} placeholder="/assets/images/categories/bridal-collection.jpg" className="w-full px-3.5 py-2 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
                    </div>
                    <p className="text-[10px] text-[#B0A69C]">Recommended: 2:3 portrait ratio. JPG/PNG/WebP.</p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-[#EDE6DD]" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">Sub-Category Name *</label>
                  <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Maharani Bridal Collection" className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm font-medium text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2"><Tag className="w-3 h-3 inline mr-1 mb-0.5" />Badge / Tag</label>
                  <input type="text" value={formTag} onChange={(e) => setFormTag(e.target.value)} placeholder="MAHARANI, HERITAGE…" className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs font-heading uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">Editorial Subtitle</label>
                <input type="text" value={formSubtitle} onChange={(e) => setFormSubtitle(e.target.value)} placeholder="Imperial Heirloom Drapes with Heavy Brocade Borders" className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] transition-colors" />
              </div>

              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2"><AlignLeft className="w-3 h-3 inline mr-1.5 mb-0.5" />Description *</label>
                <textarea rows={4} required value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="Opulent drapes adorned with intricate gold motifs and rich bridal hues, all in certified pure silk…" className="w-full px-4 py-3 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm text-[#1A1A1A] leading-relaxed focus:outline-none focus:border-[#5A0F1E] transition-colors resize-none" />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.1em] shadow-sm transition-all disabled:opacity-60">
                  {saving ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : <><Check className="w-3.5 h-3.5 stroke-[2.5]" />{isEdit ? 'Save Changes' : 'Add Sub-Category'}</>}
                </button>
                <button type="button" onClick={() => { setViewMode('sub-list'); resetForm(); }} className="px-6 py-3 rounded-2xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // =====================================================
  // SUB-CATEGORY LIST (when a main category is selected)
  // =====================================================
  if (viewMode === 'sub-list' && selectedCat) {
    const subcats = getSubcatsForCat(selectedCat.slug);
    return (
      <AdminLayout activeCounts={{ categories: categories.length }}>
        <div className="space-y-6">
          {/* Breadcrumb + Header */}
          <div className="bg-white rounded-[24px] border border-[#EDE6DD] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-2 mb-3 text-xs font-heading uppercase tracking-wider text-[#9C8E84]">
              <button onClick={() => { setViewMode('main-list'); setSelectedCat(null); }} className="hover:text-[#5A0F1E] transition-colors flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" />Main Menu
              </button>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#5A0F1E] font-bold">{selectedCat.name}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-[#FAF6F1] border border-[#EDE6DD] shrink-0">
                  <Image src={selectedCat.image || '/assets/images/categories/bridal-collection.jpg'} alt={selectedCat.name} fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <h1 className="text-xl font-heading font-bold text-[#1A1A1A] tracking-tight">{selectedCat.name}</h1>
                  <p className="text-xs text-[#5C554D] mt-0.5">{subcats.length} sub-categor{subcats.length !== 1 ? 'ies' : 'y'}</p>
                </div>
              </div>
              <button
                onClick={() => { resetForm(); setViewMode('add-subcategory'); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-sm transition-all shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                Add Sub-Category
              </button>
            </div>
          </div>

          {/* Sub-category cards */}
          {subcats.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#EDE6DD] p-16 flex flex-col items-center justify-center text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF6F1] border border-[#EDE6DD] flex items-center justify-center mb-4">
                <Package className="w-6 h-6 text-[#C9BBAD] stroke-[1.5]" />
              </div>
              <p className="font-heading font-bold text-sm text-[#1A1A1A] mb-1">No sub-categories yet</p>
              <p className="text-xs text-[#7C7267] mb-5">Add sub-categories that will appear in the navigation dropdown for {selectedCat.name}.</p>
              <button onClick={() => { resetForm(); setViewMode('add-subcategory'); }} className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-sm transition-all">
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />Add First Sub-Category
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-[24px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
              <div className="divide-y divide-[#EDE6DD]/60">
                {subcats.map((sub) => (
                  <div key={sub.id} className="flex items-center gap-5 p-5 hover:bg-[#FAF6F1]/40 transition-colors">
                    {/* Image */}
                    <div className="relative w-16 h-20 rounded-2xl overflow-hidden bg-[#FAF6F1] border border-[#EDE6DD] shrink-0">
                      <Image src={sub.image || '/assets/images/categories/bridal-collection.jpg'} alt={sub.title} fill sizes="64px" className="object-cover" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-heading font-bold text-sm text-[#1A1A1A] truncate">{sub.title}</h4>
                        {sub.tag && (
                          <span className="text-[8px] font-heading font-bold uppercase tracking-wider bg-[#F8E7EA] text-[#5A0F1E] px-2 py-0.5 rounded-full shrink-0">{sub.tag}</span>
                        )}
                      </div>
                      {sub.subtitle && <p className="text-[11px] text-[#5A0F1E] font-medium mb-0.5 truncate">{sub.subtitle}</p>}
                      <p className="text-[11px] text-[#7C7267] line-clamp-2 leading-relaxed">{sub.description}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingSubmenu(sub);
                          setFormName(sub.title);
                          setFormSubtitle(sub.subtitle || '');
                          setFormDesc(sub.description || '');
                          setFormTag(sub.tag || '');
                          setFormImage(sub.image || '');
                          setImagePreview(sub.image || null);
                          setViewMode('edit-subcategory');
                        }}
                        className="p-2 rounded-xl text-[#7C7267] hover:text-[#5A0F1E] hover:bg-[#F8E7EA] transition-colors"
                      >
                        <Edit2 className="w-4 h-4 stroke-[1.8]" />
                      </button>
                      <button onClick={() => handleDeleteSubmenu(sub)} className="p-2 rounded-xl text-[#7C7267] hover:text-rose-600 hover:bg-rose-50 transition-colors">
                        <Trash2 className="w-4 h-4 stroke-[1.8]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    );
  }

  // =====================================================
  // DEFAULT: MAIN MENU LIST
  // =====================================================
  return (
    <AdminLayout activeCounts={{ categories: categories.length }}>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-[24px] border border-[#EDE6DD] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#5A0F1E]" />
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                TAXONOMY ARCHITECTURE
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] tracking-tight">
              Categories
            </h1>
            <p className="text-xs text-[#5C554D] mt-0.5">
              Select a main menu category to view and manage its sub-categories.
            </p>
          </div>
          <button
            onClick={() => { resetForm(); setViewMode('add-category'); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-sm transition-all shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Add Main Category
          </button>
        </div>

        {/* Category List */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-[#EDE6DD] border-t-[#5A0F1E] rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-[24px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm text-[#1A1A1A]">Default Storefront Main Menu</h2>
              <span className="text-xs text-[#7C7267]">{categories.length} categories</span>
            </div>
            <div className="divide-y divide-[#EDE6DD]/60">
              {categories.map((cat, idx) => {
                const subcatCount = getSubcatsForCat(cat.slug).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCat(cat); setViewMode('sub-list'); }}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#FAF6F1]/60 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-4">
                      {/* Index */}
                      <span className="w-6 h-6 rounded-full bg-[#FAF6F1] border border-[#EDE6DD] text-[10px] font-heading font-bold text-[#5C554D] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      {/* Image */}
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#FAF6F1] border border-[#EDE6DD] shrink-0">
                        <Image src={cat.image || '/assets/images/categories/bridal-collection.jpg'} alt={cat.name} fill sizes="40px" className="object-cover" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-heading font-bold text-sm uppercase tracking-[0.08em] text-[#1A1A1A] group-hover:text-[#5A0F1E] transition-colors">
                            {cat.name}
                          </h3>
                          {cat.badge && (
                            <span className="text-[8px] font-heading font-bold uppercase tracking-wider bg-[#5A0F1E] text-[#E5C769] px-2 py-0.5 rounded-full">
                              {cat.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7C7267] mt-0.5">
                          {subcatCount} sub-categor{subcatCount !== 1 ? 'ies' : 'y'}
                          {cat.description && ` • ${cat.description.slice(0, 60)}${cat.description.length > 60 ? '…' : ''}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCat(cat);
                            setFormName(cat.name);
                            setFormDesc(cat.description || '');
                            setFormBadge(cat.badge || '');
                            setFormImage(cat.image || '');
                            setImagePreview(cat.image || null);
                            setViewMode('edit-category');
                          }}
                          className="p-2 rounded-xl text-[#7C7267] hover:text-[#5A0F1E] hover:bg-[#F8E7EA] transition-colors"
                          role="button"
                        >
                          <Edit2 className="w-3.5 h-3.5 stroke-[1.8]" />
                        </span>
                        <span
                          onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat); }}
                          className="p-2 rounded-xl text-[#7C7267] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          role="button"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.8]" />
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#C0B4AA] group-hover:text-[#5A0F1E] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
