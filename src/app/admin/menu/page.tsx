'use client';
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { AdminLayout, adminToast } from '@/components/admin/AdminLayout';
import {
  LayoutList,
  Plus,
  Trash2,
  Edit2,
  ChevronRight,
  ChevronDown,
  X,
  ImageIcon,
  AlignLeft,
  Tag,
  Check,
  ArrowLeft,
} from 'lucide-react';
import type { AdminCategory, AdminSubmenu } from '@/lib/adminData';

type ViewMode = 'list' | 'add-submenu' | 'edit-submenu';

export default function AdminMenuPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [submenus, setSubmenus] = useState<AdminSubmenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeCatForAdd, setActiveCatForAdd] = useState<AdminCategory | null>(null);

  // Add submenu form state
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTag, setFormTag] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Edit submenu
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

  const getSubmenusForCat = (catSlug: string) =>
    submenus.filter((s) => s.categoryId === catSlug);

  const resetForm = () => {
    setFormTitle('');
    setFormSubtitle('');
    setFormDesc('');
    setFormTag('');
    setFormImage('');
    setImagePreview(null);
    setEditingSubmenu(null);
  };

  const handleOpenAdd = (cat: AdminCategory) => {
    resetForm();
    setActiveCatForAdd(cat);
    setViewMode('add-submenu');
  };

  const handleOpenEdit = (sub: AdminSubmenu) => {
    const cat = categories.find((c) => c.slug === sub.categoryId) || null;
    setActiveCatForAdd(cat);
    setEditingSubmenu(sub);
    setFormTitle(sub.title);
    setFormSubtitle(sub.subtitle || '');
    setFormDesc(sub.description || '');
    setFormTag(sub.tag || '');
    setFormImage(sub.image || '');
    setImagePreview(sub.image || null);
    setViewMode('edit-submenu');
  };

  // Handle image file upload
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

  const handleSubmitSubmenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !activeCatForAdd) return;

    setFormSaving(true);
    const isEdit = viewMode === 'edit-submenu' && editingSubmenu;

    try {
      const payload = {
        type: 'submenu',
        id: isEdit ? editingSubmenu!.id : undefined,
        categoryId: activeCatForAdd.slug,
        title: formTitle,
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
        adminToast.success(isEdit ? `Submenu "${formTitle}" updated` : `Submenu "${formTitle}" added`);
        setViewMode('list');
        setExpandedCat(activeCatForAdd.slug);
        resetForm();
        fetchData();
      } else {
        const data = await res.json();
        adminToast.error(data.error || 'Failed to save submenu');
      }
    } catch {
      adminToast.error('Network error');
    } finally {
      setFormSaving(false);
    }
  };

  const handleDeleteSubmenu = async (sub: AdminSubmenu) => {
    if (!window.confirm(`Delete submenu "${sub.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${sub.id}&type=submenu`, {
        method: 'DELETE',
      });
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

  // =====================================
  // ADD / EDIT SUBMENU FULL-PAGE FORM
  // =====================================
  if (viewMode === 'add-submenu' || viewMode === 'edit-submenu') {
    const isEdit = viewMode === 'edit-submenu';
    return (
      <AdminLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Back header */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setViewMode('list'); resetForm(); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] hover:border-[#5A0F1E] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.8]" />
              Back to Menu
            </button>
            <div className="h-4 w-px bg-[#EDE6DD]" />
            <div>
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                {activeCatForAdd?.name}
              </span>
              <span className="text-[10px] text-[#7C7267] ml-2">
                {isEdit ? '— Edit Submenu' : '— Add New Submenu'}
              </span>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-[28px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            {/* Form Header */}
            <div className="px-8 py-6 border-b border-[#EDE6DD] bg-[#FAF6F1]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F8E7EA] flex items-center justify-center">
                  <LayoutList className="w-5 h-5 text-[#5A0F1E] stroke-[1.8]" />
                </div>
                <div>
                  <h1 className="font-heading font-bold text-lg text-[#1A1A1A]">
                    {isEdit ? 'Edit Submenu' : 'New Submenu'}
                  </h1>
                  <p className="text-xs text-[#7C7267] mt-0.5">
                    Under <strong className="text-[#5A0F1E]">{activeCatForAdd?.name}</strong> — appears in header dropdown
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitSubmenu} className="p-8 space-y-7">
              {/* IMAGE UPLOAD */}
              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-3">
                  <ImageIcon className="w-3 h-3 inline mr-1.5 mb-0.5" />
                  Submenu Image
                </label>
                <div className="flex gap-5 items-start">
                  {/* Preview */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-28 h-36 rounded-2xl overflow-hidden bg-[#FAF6F1] border-2 border-dashed border-[#C9BBAD] hover:border-[#5A0F1E] transition-colors cursor-pointer group shrink-0"
                  >
                    {imagePreview ? (
                      <>
                        <Image
                          src={imagePreview}
                          alt="Preview"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ImageIcon className="w-5 h-5 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[#9C8E84] group-hover:text-[#5A0F1E] transition-colors">
                        <ImageIcon className="w-6 h-6 stroke-[1.5]" />
                        <span className="text-[9px] font-heading font-bold uppercase tracking-wider text-center">
                          Click to<br />upload
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl border border-[#EDE6DD] hover:border-[#5A0F1E] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] transition-colors"
                    >
                      Browse File
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div>
                      <label className="block text-[10px] font-heading font-semibold text-[#9C8E84] mb-1 uppercase tracking-wider">
                        Or paste URL
                      </label>
                      <input
                        type="text"
                        value={formImage}
                        onChange={(e) => {
                          setFormImage(e.target.value);
                          setImagePreview(e.target.value || null);
                        }}
                        placeholder="/assets/images/categories/bridal-collection.jpg"
                        className="w-full px-3.5 py-2 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white transition-colors"
                      />
                    </div>
                    <p className="text-[10px] text-[#B0A69C]">
                      Recommended: 2:3 portrait ratio, min 400×600px. JPG/PNG/WebP.
                    </p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-[#EDE6DD]" />

              {/* NAME / TITLE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">
                    Submenu Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Maharani Bridal Collection"
                    className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm font-medium text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">
                    <Tag className="w-3 h-3 inline mr-1 mb-0.5" />
                    Badge / Tag
                  </label>
                  <input
                    type="text"
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    placeholder="MAHARANI, HEIRLOOM, NEW…"
                    className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-xs font-heading uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* SUBTITLE */}
              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">
                  Editorial Subtitle
                </label>
                <input
                  type="text"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="Imperial Heirloom Drapes with Heavy Brocade Borders"
                  className="w-full px-4 py-2.5 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white transition-colors"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="block text-[11px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-2">
                  <AlignLeft className="w-3 h-3 inline mr-1.5 mb-0.5" />
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Fit for queens and royal celebrations — opulent drapes adorned with intricate gold motifs and rich bridal hues, all in certified pure Kanchipuram silk…"
                  className="w-full px-4 py-3 bg-[#FAF6F1] border border-[#EDE6DD] rounded-xl text-sm text-[#1A1A1A] leading-relaxed focus:outline-none focus:border-[#5A0F1E] focus:bg-white transition-colors resize-none"
                />
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={formSaving}
                  className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.1em] shadow-sm transition-all disabled:opacity-60"
                >
                  {formSaving ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      {isEdit ? 'Save Changes' : 'Add Submenu'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setViewMode('list'); resetForm(); }}
                  className="px-6 py-3 rounded-2xl border border-[#EDE6DD] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // =====================================
  // MAIN LIST VIEW
  // =====================================
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="bg-white rounded-[24px] border border-[#EDE6DD] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#5A0F1E]" />
                <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                  NAVIGATION ARCHITECTURE
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] tracking-tight">
                Menu Manager
              </h1>
              <p className="text-xs text-[#5C554D] mt-0.5">
                All storefront nav main menu items and their submenu collections. Click any menu to expand and manage submenus.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="text-2xl font-heading font-bold text-[#1A1A1A]">{categories.length}</span>
              <span className="text-[10px] text-[#7C7267] block font-heading uppercase tracking-wider">Main Menus</span>
            </div>
          </div>
        </div>

        {/* Menu List */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-[#EDE6DD] border-t-[#5A0F1E] rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((cat, idx) => {
              const catSubmenus = getSubmenusForCat(cat.slug);
              const isExpanded = expandedCat === cat.slug;

              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-[22px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
                >
                  {/* Category Row (clickable to expand) */}
                  <button
                    onClick={() => setExpandedCat(isExpanded ? null : cat.slug)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#FAF6F1]/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Order badge */}
                      <span className="w-6 h-6 rounded-full bg-[#FAF6F1] border border-[#EDE6DD] text-[10px] font-heading font-bold text-[#5C554D] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>

                      {/* Category image */}
                      <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-[#FAF6F1] border border-[#EDE6DD] shrink-0">
                        <Image
                          src={cat.image || '/assets/images/categories/bridal-collection.jpg'}
                          alt={cat.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>

                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <h3 className="font-heading font-bold text-sm uppercase tracking-[0.08em] text-[#1A1A1A]">
                            {cat.name}
                          </h3>
                          {cat.badge && (
                            <span className="text-[8px] font-heading font-bold uppercase tracking-wider bg-[#5A0F1E] text-[#E5C769] px-2 py-0.5 rounded-full">
                              {cat.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7C7267] mt-0.5 font-medium">
                          {catSubmenus.length} submenu{catSubmenus.length !== 1 ? 's' : ''}
                          {cat.description && ` • ${cat.description.slice(0, 50)}${cat.description.length > 50 ? '…' : ''}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleOpenAdd(cat); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E7EA] hover:bg-[#5A0F1E] text-[#5A0F1E] hover:text-white text-[10px] font-heading font-bold uppercase tracking-wider transition-colors"
                      >
                        <Plus className="w-3 h-3 stroke-[2.5]" />
                        Add Submenu
                      </button>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-[#5A0F1E]" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Submenu List */}
                  {isExpanded && (
                    <div className="border-t border-[#EDE6DD]">
                      {catSubmenus.length === 0 ? (
                        <div className="px-5 py-6 text-center">
                          <p className="text-xs text-[#9C8E84] font-heading">No submenus yet.</p>
                          <button
                            onClick={() => handleOpenAdd(cat)}
                            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FAF6F1] border border-[#EDE6DD] hover:border-[#5A0F1E] text-xs font-heading font-bold uppercase tracking-wider text-[#5C554D] hover:text-[#5A0F1E] transition-colors"
                          >
                            <Plus className="w-3 h-3 stroke-[2.5]" />
                            Add First Submenu
                          </button>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#EDE6DD]/60">
                          {catSubmenus.map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#FAF6F1]/50 transition-colors"
                            >
                              {/* Submenu image */}
                              <div className="relative w-12 h-16 rounded-xl overflow-hidden bg-[#FAF6F1] border border-[#EDE6DD] shrink-0">
                                <Image
                                  src={sub.image || '/assets/images/categories/bridal-collection.jpg'}
                                  alt={sub.title}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>

                              {/* Text */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <h4 className="font-heading font-bold text-xs text-[#1A1A1A] truncate">
                                    {sub.title}
                                  </h4>
                                  {sub.tag && (
                                    <span className="text-[8px] font-heading font-bold uppercase tracking-wider bg-[#F8E7EA] text-[#5A0F1E] px-1.5 py-0.5 rounded-full shrink-0">
                                      {sub.tag}
                                    </span>
                                  )}
                                </div>
                                {sub.subtitle && (
                                  <p className="text-[10.5px] text-[#5A0F1E] font-medium truncate">
                                    {sub.subtitle}
                                  </p>
                                )}
                                <p className="text-[10.5px] text-[#7C7267] mt-0.5 line-clamp-1">
                                  {sub.description}
                                </p>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => handleOpenEdit(sub)}
                                  className="p-2 rounded-lg text-[#7C7267] hover:text-[#5A0F1E] hover:bg-[#F8E7EA] transition-colors"
                                  title="Edit submenu"
                                >
                                  <Edit2 className="w-3.5 h-3.5 stroke-[1.8]" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSubmenu(sub)}
                                  className="p-2 rounded-lg text-[#7C7267] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                  title="Delete submenu"
                                >
                                  <Trash2 className="w-3.5 h-3.5 stroke-[1.8]" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
