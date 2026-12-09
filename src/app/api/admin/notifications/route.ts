import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/adminAuth';
import { getAdminStore, saveAdminStore } from '@/lib/adminData';

export async function GET(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = getAdminStore();
  const unreadCount = store.notifications.filter((n) => !n.read).length;

  return NextResponse.json({
    notifications: store.notifications,
    unreadCount,
  });
}

export async function POST(req: NextRequest) {
  const admin = await authenticateAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, markAllAsRead } = body || {};
    const store = getAdminStore();

    if (markAllAsRead) {
      store.notifications = store.notifications.map((n) => ({ ...n, read: true }));
      saveAdminStore(store);
      return NextResponse.json({ success: true, message: 'All notifications marked as read' });
    }

    if (id) {
      const idx = store.notifications.findIndex((n) => n.id === id);
      if (idx !== -1) {
        store.notifications[idx].read = true;
        saveAdminStore(store);
      }
      return NextResponse.json({ success: true, message: 'Notification marked as read' });
    }

    return NextResponse.json({ error: 'Notification ID or markAllAsRead is required' }, { status: 400 });
  } catch (error: any) {
    console.error('Failed to update notification:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
