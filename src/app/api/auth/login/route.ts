import { NextRequest, NextResponse } from 'next/server';
import {
  findCustomerByEmail,
  verifyPassword,
  signCustomerToken,
  saveCustomer,
  CUSTOMER_COOKIE_NAME,
} from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, rememberMe, wishlist = [] } = body || {};

    if (!email || !password) {
      return NextResponse.json({ error: 'Email address and password are required.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    let customer = await findCustomerByEmail(cleanEmail);

    if (!customer || !customer.passwordHash) {
      return NextResponse.json(
        { error: 'No account found with this email. Please check your spelling or sign up.' },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, customer.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Incorrect password. Please verify and try again, or use "Forgot Password".' },
        { status: 401 }
      );
    }

    // Merge unauthenticated wishlist items if any
    if (Array.isArray(wishlist) && wishlist.length > 0) {
      const mergedWishlist = Array.from(new Set([...(customer.wishlist || []), ...wishlist]));
      customer = {
        ...customer,
        wishlist: mergedWishlist,
      };
      await saveCustomer(customer);
    }

    const token = await signCustomerToken(customer, !!rememberMe);
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;

    const response = NextResponse.json({
      success: true,
      message: `Welcome back to Snehalayaa Silks, ${customer.name}!`,
      user: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        dob: customer.dob,
        memberSince: customer.memberSince,
        wishlist: customer.wishlist,
        addresses: customer.addresses,
        orders: customer.orders,
      },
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
    console.error('Email Login Error:', error);
    return NextResponse.json({ error: 'Login authentication error. Please try again.' }, { status: 500 });
  }
}
