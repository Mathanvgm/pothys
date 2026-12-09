import { NextRequest, NextResponse } from 'next/server';
import { getCustomerSession, saveCustomer, findCustomerByEmail } from '@/lib/customerAuth';

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: session,
    });
  } catch (error) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, dob, addresses, wishlist } = body;

    const current = await findCustomerByEmail(session.email);
    if (!current) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    const updated = await saveCustomer({
      ...current,
      name: name !== undefined ? name.trim() : current.name,
      phone: phone !== undefined ? phone.replace(/[^0-9]/g, '').slice(-10) : current.phone,
      dob: dob !== undefined ? dob.trim() : current.dob,
      addresses: addresses !== undefined ? addresses : current.addresses,
      wishlist: wishlist !== undefined ? wishlist : current.wishlist,
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updated,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
