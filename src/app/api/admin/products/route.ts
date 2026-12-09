import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';
import { getAdminStore, saveAdminStore, AdminProduct } from '@/lib/adminData';
import { connectToDatabase } from '@/lib/db';
import { ProductModel } from '@/models/Product';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.toLowerCase().trim() || '';
  const category = searchParams.get('category')?.toLowerCase().trim() || 'all';
  const sortBy = searchParams.get('sortBy') || 'createdAt'; // 'name' | 'price' | 'stock' | 'status' | 'createdAt'
  const sortOrder = searchParams.get('sortOrder') || 'desc'; // 'asc' | 'desc'
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.max(1, parseInt(searchParams.get('limit') || '10', 10));

  const store = getAdminStore();
  let list = store.products.filter((p) => !p.deletedAt);

  // Search filter
  if (q) {
    list = list.filter((p) => {
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      const matchTags = p.tags.some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchSku || matchCat || matchTags;
    });
  }

  // Category filter
  if (category && category !== 'all') {
    list = list.filter((p) => {
      if (
        category === 'new-arrival' ||
        category === 'new-arrivals' ||
        category === 'just-arrived'
      ) {
        return (
          Boolean(p.isJustArrived) ||
          p.categorySlug === 'new-arrival' ||
          p.category?.toLowerCase() === 'just arrived' ||
          p.category?.toLowerCase() === 'new arrival' ||
          (p.tags && p.tags.some((t) => {
            const low = t.toLowerCase();
            return low.includes('new arrival') || low.includes('just arrived') || low === 'new';
          }))
        );
      }
      const cSlug = p.categorySlug?.toLowerCase() || '';
      const cName = p.category?.toLowerCase() || '';
      return cSlug === category || cName === category;
    });
  }

  // Sorting
  list.sort((a, b) => {
    let comp = 0;
    if (sortBy === 'name' || sortBy === 'title') {
      comp = a.title.localeCompare(b.title);
    } else if (sortBy === 'price') {
      comp = a.rawPrice - b.rawPrice;
    } else if (sortBy === 'stock') {
      comp = a.stock - b.stock;
    } else if (sortBy === 'status') {
      comp = a.status.localeCompare(b.status);
    } else {
      comp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  const total = list.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const paginated = list.slice((page - 1) * limit, page * limit);

  // Unique categories for filtering
  const categories = store.categories.map((c) => ({
    name: c.name,
    slug: c.slug,
  }));

  return NextResponse.json({
    products: paginated,
    total,
    page,
    totalPages,
    limit,
    categories,
    submenus: store.submenus || [],
  });
}

export async function POST(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title,
      category,
      price,
      discountPrice,
      stock,
      fabric,
      color,
      tags,
      description,
      status,
      isJustArrived,
      isFeatured,
      images,
      sku: customSku,
      submenuId,
      submenuTitle,
    } = body;

    if (!title || !category || price === undefined) {
      return NextResponse.json(
        { error: 'Title, Category, and Price are required.' },
        { status: 400 }
      );
    }

    const store = getAdminStore();
    const rawPrice = typeof price === 'number' ? price : parseInt(String(price).replace(/[^\d]/g, ''), 10) || 0;
    const rawDiscount = discountPrice ? (typeof discountPrice === 'number' ? discountPrice : parseInt(String(discountPrice).replace(/[^\d]/g, ''), 10)) : undefined;

    const id = `prod-${Date.now()}`;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const sku = customSku || `SNH-${catSlug.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newProduct: AdminProduct = {
      id,
      sku,
      title,
      slug,
      category,
      categorySlug: catSlug,
      submenuId: submenuId || undefined,
      submenuTitle: submenuTitle || undefined,
      price: `₹${rawPrice.toLocaleString('en-IN')}`,
      rawPrice,
      discountPrice: rawDiscount ? `₹${rawDiscount.toLocaleString('en-IN')}` : undefined,
      rawDiscountPrice: rawDiscount,
      stock: Number(stock) || 0,
      fabric: fabric || 'Pure Mulberry Silk Mark Certified',
      color: color || 'Royal Gold',
      tags: Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : ['Pure Silk Mark'],
      description: description || 'Handcrafted luxury pure silk weave from Snehalayaa Silks.',
      status: status === 'hidden' ? 'hidden' : 'active',
      isJustArrived: !!isJustArrived,
      isFeatured: !!isFeatured,
      images: Array.isArray(images) && images.length > 0 ? images : ['/assets/images/categories/bridal-collection.jpg'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };

    store.products.unshift(newProduct);

    // If low stock, trigger notification
    if (newProduct.stock <= store.settings.lowStockThreshold && newProduct.stock > 0) {
      store.notifications.unshift({
        id: `notif-stock-${newProduct.id}`,
        type: 'low_stock',
        title: `Low Stock Alert (${newProduct.stock} left)`,
        message: `${newProduct.title} [${newProduct.sku}] was added with low stock: ${newProduct.stock} units.`,
        sku: newProduct.sku,
        productId: newProduct.id,
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'warning',
      });
    }

    saveAdminStore(store);

    // Save directly to MongoDB Atlas
    try {
      const conn = await connectToDatabase();
      if (conn) {
        await ProductModel.findOneAndUpdate(
          { $or: [{ sku: newProduct.sku }, { id: newProduct.id }] },
          {
            $set: {
              id: newProduct.id,
              name: newProduct.title,
              sku: newProduct.sku,
              category: newProduct.category,
              price: newProduct.rawPrice,
              stock: newProduct.stock,
              status: newProduct.status === 'hidden' ? 'inactive' : 'active',
              image: newProduct.images?.[0] || '',
              description: newProduct.description,
            },
          },
          { upsert: true, new: true }
        );
        console.log(`[MongoDB Atlas] Successfully persisted product "${newProduct.title}" [${newProduct.sku}] to snehalayaa_admin.products`);
      }
    } catch (dbErr: any) {
      console.warn('Direct MongoDB save notice on POST:', dbErr.message);
    }

    // Forward to backend API & MongoDB Atlas if port 5001 is active
    const backendUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
    try {
      await fetch(`${backendUrl}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newProduct.id,
          name: newProduct.title,
          sku: newProduct.sku,
          category: newProduct.category,
          price: newProduct.rawPrice,
          stock: newProduct.stock,
          status: newProduct.status === 'hidden' ? 'inactive' : 'active',
          image: newProduct.images?.[0] || '',
          description: newProduct.description,
        }),
        signal: AbortSignal.timeout(2000),
      });
    } catch (e) {
      // Backend sync optional
    }

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error: any) {
    console.error('Failed to create product:', error);
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const store = getAdminStore();
    const idx = store.products.findIndex((p) => p.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const current = store.products[idx];

    // Handle price updates
    let rawPrice = current.rawPrice;
    let formattedPrice = current.price;
    if (updates.price !== undefined) {
      rawPrice = typeof updates.price === 'number' ? updates.price : parseInt(String(updates.price).replace(/[^\d]/g, ''), 10) || 0;
      formattedPrice = `₹${rawPrice.toLocaleString('en-IN')}`;
    }

    let rawDiscount = current.rawDiscountPrice;
    let formattedDiscount = current.discountPrice;
    if (updates.discountPrice !== undefined) {
      if (updates.discountPrice === '' || updates.discountPrice === null) {
        rawDiscount = undefined;
        formattedDiscount = undefined;
      } else {
        rawDiscount = typeof updates.discountPrice === 'number' ? updates.discountPrice : parseInt(String(updates.discountPrice).replace(/[^\d]/g, ''), 10);
        formattedDiscount = rawDiscount ? `₹${rawDiscount.toLocaleString('en-IN')}` : undefined;
      }
    }

    // Handle stock update & low stock notification
    const stockVal = updates.stock !== undefined ? Number(updates.stock) : current.stock;
    if (stockVal <= store.settings.lowStockThreshold && stockVal > 0 && current.stock > store.settings.lowStockThreshold) {
      store.notifications.unshift({
        id: `notif-stock-${current.id}-${Date.now()}`,
        type: 'low_stock',
        title: `Low Stock Alert (${stockVal} units remaining)`,
        message: `${current.title} [${current.sku}] stock reduced to ${stockVal}.`,
        sku: current.sku,
        productId: current.id,
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'warning',
      });
    }

    const updatedProduct: AdminProduct = {
      ...current,
      ...updates,
      price: formattedPrice,
      rawPrice,
      discountPrice: formattedDiscount,
      rawDiscountPrice: rawDiscount,
      stock: stockVal,
      tags: Array.isArray(updates.tags)
        ? updates.tags
        : typeof updates.tags === 'string'
        ? updates.tags.split(',').map((t: string) => t.trim())
        : current.tags,
      updatedAt: new Date().toISOString(),
    };

    store.products[idx] = updatedProduct;
    saveAdminStore(store);

    // Update directly in MongoDB Atlas
    try {
      const conn = await connectToDatabase();
      if (conn) {
        await ProductModel.findOneAndUpdate(
          { $or: [{ id }, { sku: current.sku }] },
          {
            $set: {
              ...(updates.title && { name: updates.title }),
              ...(updates.price !== undefined && { price: rawPrice }),
              ...(updates.stock !== undefined && { stock: stockVal }),
              ...(updates.category && { category: updates.category }),
              ...(updates.status && { status: updates.status === 'hidden' ? 'inactive' : 'active' }),
              ...(updates.images && updates.images.length > 0 && { image: updates.images[0] }),
              ...(updates.description !== undefined && { description: updates.description }),
            },
          }
        );
      }
    } catch (dbErr: any) {
      console.warn('Direct MongoDB update notice on PUT:', dbErr.message);
    }

    // Forward update to backend API & MongoDB Atlas if port 5001 is active
    const backendUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
    try {
      await fetch(`${backendUrl}/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: updatedProduct.title,
          sku: updatedProduct.sku,
          category: updatedProduct.category,
          price: updatedProduct.rawPrice,
          stock: updatedProduct.stock,
          status: updatedProduct.status === 'hidden' ? 'inactive' : 'active',
          image: updatedProduct.images?.[0] || '',
          description: updatedProduct.description,
        }),
        signal: AbortSignal.timeout(2000),
      });
    } catch (e) {
      // Backend sync optional
    }

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    console.error('Failed to update product:', error);
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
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
    const action = searchParams.get('action'); // 'undo' or 'permanent'

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const store = getAdminStore();
    const idx = store.products.findIndex((p) => p.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const backendUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

    if (action === 'undo' || action === 'restore') {
      // Restore deleted product
      store.products[idx].deletedAt = null;
      saveAdminStore(store);

      try {
        const conn = await connectToDatabase();
        if (conn) {
          await ProductModel.findOneAndUpdate({ id }, { $set: { status: 'active' } });
        }
      } catch (dbErr: any) {}

      try {
        await fetch(`${backendUrl}/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'active' }),
          signal: AbortSignal.timeout(2000),
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: 'Product restored successfully',
        product: store.products[idx],
      });
    }

    // Soft delete
    store.products[idx].deletedAt = new Date().toISOString();
    saveAdminStore(store);

    try {
      const conn = await connectToDatabase();
      if (conn) {
        await ProductModel.findOneAndUpdate({ id }, { $set: { status: 'inactive' } });
      }
    } catch (dbErr: any) {}

    try {
      await fetch(`${backendUrl}/api/products/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(2000),
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: 'Product moved to trash. You can undo within 5 seconds.',
      product: store.products[idx],
    });
  } catch (error: any) {
    console.error('Failed to delete product:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete product' }, { status: 500 });
  }
}
