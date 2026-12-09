import { NextRequest, NextResponse } from 'next/server';
import { findCustomerByEmail, createPasswordResetToken } from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body || {};

    if (!email) {
      return NextResponse.json({ error: 'Please enter your registered email address.' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const customer = await findCustomerByEmail(cleanEmail);

    if (!customer) {
      // Don't leak accounts, but return clear message
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    const resetToken = createPasswordResetToken(cleanEmail);
    const resetUrl = `/reset-password?token=${resetToken}&email=${encodeURIComponent(cleanEmail)}`;

    console.log(`[Snehalayaa Password Reset Mock] Link for ${cleanEmail}: ${resetUrl}`);

    return NextResponse.json({
      success: true,
      message: 'Password reset link sent to your email. (Valid for 15 minutes)',
      resetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined,
      token: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process password reset request.' }, { status: 500 });
  }
}
