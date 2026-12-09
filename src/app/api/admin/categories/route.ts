import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';
import { getAdminStore, saveAdminStore, AdminCategory, AdminSubmenu } from '@/lib/adminData';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = getAdminStore();
  const activeProducts = store.products.filter((p) => !p.deletedAt);

  // Compute live product counts per category
  const categoriesWithCounts = store.categories.map((c) => {
    const count = activeProducts.filter(
      (p) =>
        p.categorySlug?.toLowerCase() === c.slug.toLowerCase() ||
        p.category?.toLowerCase() === c.name.toLowerCase()
    ).length;

    return {
      ...c,
      activeProductsCount: count,
    };
  });

  return NextResponse.json({
    categories: categoriesWithCounts,
    submenus: store.submenus,
  });
}

export async function POST(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { type, name, description, slug, image, badge, categoryId, title, subtitle, tag, href } = body;
    const store = getAdminStore();

    if (type === 'submenu') {
      // Create new submenu item
      if (!title || !categoryId) {
        return NextResponse.json({ error: 'Submenu title and parent category are required' }, { status: 400 });
      }

      const parentCategory = store.categories.find(
        (c) => c.id === categoryId || c.slug === categoryId
      );

      const newSubmenu: AdminSubmenu = {
        id: `sub-${Date.now()}`,
        categoryId: categoryId,
        categoryName: parentCategory ? parentCategory.name : categoryId.toUpperCase(),
        title,
        subtitle: subtitle || 'Heirloom Handloom Craft',
        description: description || '',
        tag: tag || 'HEIRLOOM',
        image: image || '/assets/images/categories/bridal-collection.jpg',
        href: href || `/collections/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        order: store.submenus.length + 1,
      };

      store.submenus.push(newSubmenu);
      saveAdminStore(store);

      return NextResponse.json({ success: true, submenu: newSubmenu });
    }

    // Default: Create category
    if (!name) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const catSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory: AdminCategory = {
      id: `cat-${Date.now()}`,
      name: name.toUpperCase(),
      slug: catSlug,
      description: description || '',
      isMainMenu: body.isMainMenu !== undefined ? !!body.isMainMenu : true,
      badge: badge || undefined,
      image: image || '/assets/images/categories/kanchipuram-silks.jpg',
      order: store.categories.length + 1,
    };

    store.categories.push(newCategory);
    saveAdminStore(store);

    return NextResponse.json({ success: true, category: newCategory });
  } catch (error: any) {
    console.error('Failed to create category/submenu:', error);
    return NextResponse.json({ error: error.message || 'Failed to create category' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { type, id, ...updates } = body;
    const store = getAdminStore();

    if (type === 'submenu') {
      const idx = store.submenus.findIndex((s) => s.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: 'Submenu item not found' }, { status: 404 });
      }

      store.submenus[idx] = {
        ...store.submenus[idx],
        ...updates,
      };
      saveAdminStore(store);
      return NextResponse.json({ success: true, submenu: store.submenus[idx] });
    }

    // Category update
    const idx = store.categories.findIndex((c) => c.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    store.categories[idx] = {
      ...store.categories[idx],
      ...updates,
      name: updates.name ? updates.name.toUpperCase() : store.categories[idx].name,
    };
    saveAdminStore(store);

    return NextResponse.json({ success: true, category: store.categories[idx] });
  } catch (error: any) {
    console.error('Failed to update category/submenu:', error);
    return NextResponse.json({ error: error.message || 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type'); // 'category' | 'submenu'

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const store = getAdminStore();

    if (type === 'submenu') {
      store.submenus = store.submenus.filter((s) => s.id !== id);
      saveAdminStore(store);
      return NextResponse.json({ success: true, message: 'Submenu removed' });
    }

    // Category delete
    store.categories = store.categories.filter((c) => c.id !== id);
    saveAdminStore(store);

    return NextResponse.json({ success: true, message: 'Category removed' });
  } catch (error: any) {
    console.error('Failed to delete category/submenu:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete' }, { status: 500 });
  }
}
