import { NextRequest, NextResponse } from 'next/server';
import {
  verifyStoredOtp,
  findCustomerByPhone,
  saveCustomer,
  signCustomerToken,
  CUSTOMER_COOKIE_NAME,
} from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, otp, rememberMe, wishlist = [] } = body || {};

    if (!phone || !otp) {
      return NextResponse.json({ error: 'Mobile number and 6-digit OTP are required.' }, { status: 400 });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10);
    const cleanOtp = String(otp).trim();

    const isValid = verifyStoredOtp(cleanPhone, cleanOtp);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code. Please check and re-enter, or click Resend.' },
        { status: 400 }
      );
    }

    // Look up existing user or auto-provision silk circle member profile
    let customer = await findCustomerByPhone(cleanPhone);
    if (!customer) {
      customer = await saveCustomer({
        id: 'cust-' + Date.now(),
        name: `Silk Member ${cleanPhone.slice(-4)}`,
        email: `member.${cleanPhone}@snehalayaasilks.com`,
        phone: cleanPhone,
        memberSince: new Date().getFullYear().toString(),
        marketingConsent: true,
        termsAccepted: true,
        wishlist: Array.isArray(wishlist) ? wishlist : [],
      });
    } else if (Array.isArray(wishlist) && wishlist.length > 0) {
      // Merge unauthenticated wishlist items into the user's account
      const mergedWishlist = Array.from(new Set([...(customer.wishlist || []), ...wishlist]));
      customer = await saveCustomer({
        ...customer,
        wishlist: mergedWishlist,
      });
    }

    const token = await signCustomerToken(customer, !!rememberMe);
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days vs 24 hours

    const response = NextResponse.json({
      success: true,
      message: `Welcome to Snehalayaa Silks, ${customer.name}!`,
      user: customer,
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error: any) {
    console.error('Verify OTP Error:', error);
    return NextResponse.json({ error: 'Authentication failed. Please try again.' }, { status: 500 });
  }
}
