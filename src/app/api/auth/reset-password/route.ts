import { NextRequest, NextResponse } from 'next/server';
import {
  verifyPasswordResetToken,
  invalidatePasswordResetToken,
  findCustomerByEmail,
  hashPassword,
  saveCustomer,
} from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password, confirmPassword } = body || {};

    if (!token) {
      return NextResponse.json({ error: 'Reset token is required or has expired.' }, { status: 400 });
    }

    const email = verifyPasswordResetToken(token);
    if (!email) {
      return NextResponse.json(
        { error: 'Invalid or expired password reset link. Please request a new one.' },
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

    const customer = await findCustomerByEmail(email);
    if (!customer) {
      return NextResponse.json({ error: 'Customer account not found.' }, { status: 404 });
    }

    const newHash = await hashPassword(password);
    await saveCustomer({
      ...customer,
      passwordHash: newHash,
    });

    invalidatePasswordResetToken(token);

    return NextResponse.json({
      success: true,
      message: 'Your password has been successfully reset. You can now sign in with your new password.',
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reset password. Please try again.' }, { status: 500 });
  }
}
