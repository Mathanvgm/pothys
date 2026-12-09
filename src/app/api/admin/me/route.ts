import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);

  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin session expired or invalid.' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user: admin,
  });
}
