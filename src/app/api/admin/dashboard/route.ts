import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';
import { getDashboardMetrics } from '@/lib/adminData';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const metrics = getDashboardMetrics();
  return NextResponse.json({
    success: true,
    data: metrics,
    admin,
  });
}
