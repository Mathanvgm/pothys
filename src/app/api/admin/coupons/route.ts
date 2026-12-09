import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';
import { getAdminStore, saveAdminStore, AdminCoupon } from '@/lib/adminData';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = getAdminStore();
  return NextResponse.json({ coupons: store.coupons });
}

export async function POST(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { code, type, value, minOrderValue, expiryDate } = body;

    if (!code || !value || !expiryDate) {
      return NextResponse.json(
        { error: 'Code, discount value, and expiry date are required' },
        { status: 400 }
      );
    }

    const store = getAdminStore();
    const cleanCode = code.trim().toUpperCase();

    // Check duplicate
    if (store.coupons.some((c) => c.code === cleanCode)) {
      return NextResponse.json({ error: `Coupon code '${cleanCode}' already exists` }, { status: 409 });
    }

    const newCoupon: AdminCoupon = {
      id: `coup-${Date.now()}`,
      code: cleanCode,
      type: type === 'flat' ? 'flat' : 'percentage',
      value: Number(value),
      minOrderValue: Number(minOrderValue) || 0,
      expiryDate,
      isActive: true,
      usageCount: 0,
      createdAt: new Date().toISOString(),
    };

    store.coupons.unshift(newCoupon);
    saveAdminStore(store);

    return NextResponse.json({ success: true, coupon: newCoupon });
  } catch (error: any) {
    console.error('Failed to create coupon:', error);
    return NextResponse.json({ error: error.message || 'Failed to create coupon' }, { status: 500 });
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
      return NextResponse.json({ error: 'Coupon ID is required' }, { status: 400 });
    }

    const store = getAdminStore();
    const idx = store.coupons.findIndex((c) => c.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    }

    store.coupons[idx] = {
      ...store.coupons[idx],
      ...updates,
      code: updates.code ? updates.code.toUpperCase() : store.coupons[idx].code,
    };

    saveAdminStore(store);

    return NextResponse.json({ success: true, coupon: store.coupons[idx] });
  } catch (error: any) {
    console.error('Failed to update coupon:', error);
    return NextResponse.json({ error: error.message || 'Failed to update coupon' }, { status: 500 });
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

    if (!id) {
      return NextResponse.json({ error: 'Coupon ID is required' }, { status: 400 });
    }

    const store = getAdminStore();
    store.coupons = store.coupons.filter((c) => c.id !== id);
    saveAdminStore(store);

    return NextResponse.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete coupon:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete coupon' }, { status: 500 });
  }
}
