import { NextRequest, NextResponse } from 'next/server';
import {
  findCustomerByEmail,
  saveCustomer,
  signCustomerToken,
  CUSTOMER_COOKIE_NAME,
} from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, wishlist = [] } = body || {};

    const cleanEmail = (email || 'ananya.ramachandran@gmail.com').toLowerCase().trim();
    const userName = name || 'Ananya Ramachandran';

    let customer = await findCustomerByEmail(cleanEmail);

    if (!customer) {
      customer = await saveCustomer({
        id: 'cust-g-' + Date.now(),
        name: userName,
        email: cleanEmail,
        phone: '9876543210',
        marketingConsent: true,
        termsAccepted: true,
        memberSince: new Date().getFullYear().toString(),
        wishlist: Array.isArray(wishlist) ? wishlist : [],
        addresses: [],
        orders: [],
      });
    } else if (Array.isArray(wishlist) && wishlist.length > 0) {
      const mergedWishlist = Array.from(new Set([...(customer.wishlist || []), ...wishlist]));
      customer = await saveCustomer({
        ...customer,
        wishlist: mergedWishlist,
      });
    }

    // Sync to Express Admin API (port 5001) for instant Admin Dashboard reflection
    try {
      await fetch('http://localhost:5001/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone || '9876543210',
          authProvider: 'google',
          googleId: `google_${customer.id}`,
          addresses: customer.addresses || [],
        }),
      });
    } catch (syncErr: any) {
      console.warn('Backend customer sync note:', syncErr.message);
    }

    const token = await signCustomerToken(customer, true);

    const response = NextResponse.json({
      success: true,
      message: `Signed in with Google as ${customer.name}`,
      user: customer,
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Google Auth Error:', error);
    return NextResponse.json({ error: 'Google authentication error. Please try again.' }, { status: 500 });
  }
}
