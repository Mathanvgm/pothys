import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  name: string;
  role: 'SUPER ADMIN' | 'ADMIN' | 'CATALOG MANAGER';
  avatar?: string;
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || 'snehalayaa-royal-editorial-silks-admin-secret-key-2026'
);

export const DEFAULT_ADMIN: AdminUser = {
  id: 'admin-001',
  username: 'admin',
  email: 'admin@snehalayaasilks.com',
  name: 'Snehalayaa Concierge',
  role: 'SUPER ADMIN',
  avatar: '/assets/images/snehalayaa-logo.png',
};

// Default password hash for 'admin123'
export const DEFAULT_ADMIN_PASSWORD_HASH = bcrypt.hashSync('admin123', 10);

// In-memory rate limiter
interface RateLimitRecord {
  attempts: number;
  lockUntil?: number;
}

const loginAttempts = new Map<string, RateLimitRecord>();

export function checkRateLimit(key: string): { locked: boolean; remainingSeconds: number } {
  const record = loginAttempts.get(key);
  if (!record) return { locked: false, remainingSeconds: 0 };

  const now = Date.now();
  if (record.lockUntil && record.lockUntil > now) {
    const remainingSeconds = Math.ceil((record.lockUntil - now) / 1000);
    return { locked: true, remainingSeconds };
  }

  // If lockout expired, reset
  if (record.lockUntil && record.lockUntil <= now) {
    loginAttempts.delete(key);
  }

  return { locked: false, remainingSeconds: 0 };
}

export function recordFailedAttempt(key: string): { locked: boolean; remainingSeconds: number; attempts: number } {
  const now = Date.now();
  const record = loginAttempts.get(key) || { attempts: 0 };
  record.attempts += 1;

  if (record.attempts >= 5) {
    record.lockUntil = now + 15 * 60 * 1000; // 15-minute lockout
    loginAttempts.set(key, record);
    return { locked: true, remainingSeconds: 15 * 60, attempts: record.attempts };
  }

  loginAttempts.set(key, record);
  return { locked: false, remainingSeconds: 0, attempts: record.attempts };
}

export function resetRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signAdminToken(admin: AdminUser, rememberMe = false): Promise<string> {
  const exp = rememberMe ? '30d' : '24h';
  return new SignJWT({ ...admin })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(exp)
    .sign(JWT_SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      id: payload.id as string,
      username: payload.username as string,
      email: payload.email as string,
      name: payload.name as string,
      role: (payload.role as AdminUser['role']) || 'SUPER ADMIN',
      avatar: payload.avatar as string | undefined,
    };
  } catch {
    return null;
  }
}

export async function getSessionFromCookie(): Promise<AdminUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session')?.value;
    if (!token) return null;
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

export async function authenticateAdmin(req?: Request | NextRequest): Promise<AdminUser | null> {
  if (req) {
    const cookieHeader = req.headers.get('cookie') || '';
    const match = cookieHeader.match(/admin_session=([^;]+)/);
    if (match && match[1]) {
      const user = await verifyAdminToken(match[1]);
      if (user) return user;
    }
    // Also check Authorization Bearer if passed
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const user = await verifyAdminToken(authHeader.substring(7));
      if (user) return user;
    }
  }

  // Fallback to server cookies helper
  return await getSessionFromCookie();
}
