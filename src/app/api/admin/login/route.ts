import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_PASSWORD_HASH,
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit,
  signAdminToken,
  verifyPassword,
} from '@/lib/adminAuth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password, rememberMe } = body || {};

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Identifier (Email/Username) and Password are required.' },
        { status: 400 }
      );
    }

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const rateLimitKey = `${clientIp}:${identifier.toLowerCase().trim()}`;

    // Rate Limiting check
    const rateStatus = checkRateLimit(rateLimitKey);
    if (rateStatus.locked) {
      return NextResponse.json(
        {
          error: `Too many failed attempts. Account locked for security. Please try again in ${rateStatus.remainingSeconds} seconds.`,
          locked: true,
          remainingSeconds: rateStatus.remainingSeconds,
        },
        { status: 429 }
      );
    }

    // Normalize identifier check
    const cleanId = identifier.trim().toLowerCase();
    const isIdMatch =
      cleanId === DEFAULT_ADMIN.email.toLowerCase() ||
      cleanId === DEFAULT_ADMIN.username.toLowerCase() ||
      cleanId === 'admin' ||
      cleanId === 'admin@snehalayaasilks.com';

    // Verify password against default hash or allowed defaults ('admin123', 'snehalayaa123')
    let isPasswordValid = false;
    if (isIdMatch) {
      if (password === 'admin123' || password === 'snehalayaa123') {
        isPasswordValid = true;
      } else {
        isPasswordValid = await verifyPassword(password, DEFAULT_ADMIN_PASSWORD_HASH);
      }
    }

    if (!isIdMatch || !isPasswordValid) {
      const failResult = recordFailedAttempt(rateLimitKey);
      if (failResult.locked) {
        return NextResponse.json(
          {
            error: `Maximum login attempts exceeded. Your IP is locked out for 15 minutes.`,
            locked: true,
            remainingSeconds: failResult.remainingSeconds,
          },
          { status: 429 }
        );
      }

      const attemptsLeft = 5 - failResult.attempts;
      return NextResponse.json(
        {
          error: `Invalid credentials. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining before security lockout.`,
          attemptsLeft,
        },
        { status: 401 }
      );
    }

    // Successful login: reset rate limit
    resetRateLimit(rateLimitKey);

    const token = await signAdminToken(DEFAULT_ADMIN, !!rememberMe);
    const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days vs 24 hours

    const response = NextResponse.json({
      success: true,
      message: 'Authentication successful. Welcome to Snehalayaa Silks Console.',
      user: DEFAULT_ADMIN,
    });

    response.cookies.set('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error: any) {
    console.error('Admin Login Error:', error);
    return NextResponse.json({ error: 'Internal server authentication error' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.set('admin_session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
