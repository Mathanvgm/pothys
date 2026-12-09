import { NextRequest, NextResponse } from 'next/server';
import {
  findCustomerByEmail,
  findCustomerByPhone,
  hashPassword,
  saveCustomer,
  signCustomerToken,
  CUSTOMER_COOKIE_NAME,
} from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      dob,
      marketingConsent = false,
      termsAccepted = true,
      wishlist = [],
      address,
    } = body || {};

    // Validation
    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const cleanPhone = phone ? phone.replace(/[^0-9]/g, '').slice(-10) : '';
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      return NextResponse.json(
        { error: 'Password must contain at least one uppercase letter and one number.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    if (!termsAccepted) {
      return NextResponse.json(
        { error: 'Please accept the Terms & Conditions and Privacy Policy to continue.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing email
    const existingEmail = await findCustomerByEmail(cleanEmail);
    if (existingEmail) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    // Check existing phone
    const existingPhone = await findCustomerByPhone(cleanPhone);
    if (existingPhone) {
      return NextResponse.json(
        { error: 'An account with this mobile number already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const initialAddresses = [];
    if (address && address.addressLine1 && address.pincode) {
      initialAddresses.push({
        id: 'addr-' + Date.now(),
        label: address.type || 'Home',
        name: address.recipientName || name.trim(),
        phone: address.recipientPhone || cleanPhone,
        addressLine1: address.addressLine1.trim(),
        addressLine2: address.addressLine2 ? address.addressLine2.trim() : '',
        landmark: address.landmark ? address.landmark.trim() : '',
        city: address.city ? address.city.trim() : 'Chennai',
        state: address.state ? address.state.trim() : 'Tamil Nadu',
        pincode: address.pincode.trim(),
        isDefault: address.isDefault !== false,
        createdAt: new Date().toISOString(),
      });
    }

    const passwordHash = await hashPassword(password);
    const newCustomer = await saveCustomer({
      id: 'cust-' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      dob: dob ? dob.trim() : undefined,
      passwordHash,
      marketingConsent: !!marketingConsent,
      termsAccepted: true,
      memberSince: new Date().getFullYear().toString(),
      wishlist: Array.isArray(wishlist) ? wishlist : [],
      addresses: initialAddresses,
      orders: [],
    });

    // Sync to Express Admin API (port 5001) for instant Admin Customers Table reflection
    try {
      await fetch('http://localhost:5001/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newCustomer.id,
          name: newCustomer.name,
          email: newCustomer.email,
          phone: newCustomer.phone,
          dob: newCustomer.dob,
          authProvider: 'email',
          marketingConsent: newCustomer.marketingConsent,
          addresses: newCustomer.addresses || [],
        }),
      });
    } catch (syncErr: any) {
      console.warn('Backend customer sync note:', syncErr.message);
    }

    const token = await signCustomerToken(newCustomer, true);

    const response = NextResponse.json({
      success: true,
      message: `Welcome to Snehalayaa Silks, ${newCustomer.name}!`,
      user: newCustomer,
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('Customer Register Error:', error);
    return NextResponse.json({ error: 'Unable to create account. Please try again.' }, { status: 500 });
  }
}
