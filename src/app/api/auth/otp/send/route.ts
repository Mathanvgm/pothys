import { NextRequest, NextResponse } from 'next/server';
import { checkOtpRateLimit, recordOtpRequest, generateAndStoreOtp } from '@/lib/customerAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone } = body || {};

    if (!phone) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10);
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.' },
        { status: 400 }
      );
    }

    // Rate Limiting check: max 3 per 10 minutes
    const rateCheck = checkOtpRateLimit(cleanPhone);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many OTP requests. Please wait ${Math.ceil(rateCheck.remainingSeconds / 60)} minutes before requesting again.`,
          locked: true,
          remainingSeconds: rateCheck.remainingSeconds,
        },
        { status: 429 }
      );
    }

    recordOtpRequest(cleanPhone);
    const otp = generateAndStoreOtp(cleanPhone);

    console.log(`[Snehalayaa SMS Gateway Mock] Sent OTP to +91 ${cleanPhone}: ${otp}`);

    return NextResponse.json({
      success: true,
      message: `Verification code sent to +91 ${cleanPhone}. (Valid for 5 minutes)`,
      // Providing devOtp in development so user and testers can verify without real SMS delay
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
      remainingRequests: rateCheck.remainingRequests - 1,
    });
  } catch (error: any) {
    console.error('Send OTP Error:', error);
    return NextResponse.json({ error: 'Failed to send verification code. Please try again.' }, { status: 500 });
  }
}
