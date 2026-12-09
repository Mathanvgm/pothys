import { NextRequest, NextResponse } from 'next/server';
import { getAllWeaveSubmenus } from '@/lib/adminData';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    let submenus = getAllWeaveSubmenus();

    if (category && category !== 'all') {
      const c = category.toLowerCase().trim();
      submenus = submenus.filter((s) => {
        if (c === 'bridal' || c.includes('wedding')) return s.category === 'bridal';
        if (c === 'kanchipuram' || c === 'kanjivaram') return s.category === 'kanjivaram';
        if (c === 'soft-silk' || c.includes('soft-silk') || c.includes('soft_silk')) return s.category === 'soft-silk';
        if (c === 'banaras' || c.includes('banarasi')) return s.category === 'banaras';
        if (c === 'other-silks' || c === 'other-silk' || c.includes('other')) return s.category === 'other-silks';
        if (c === 'cotton' || c.includes('cotton')) return s.category === 'cotton';
        if (c === 'silk-cotton' || c.includes('silk-cotton') || c.includes('silk_cotton')) return s.category === 'silk-cotton';
        if (c === 'tussar' || c === 'tussars' || c.includes('tussar')) return s.category === 'tussars';
        return s.category === c;
      });
    }

    return NextResponse.json({ submenus });
  } catch (error: any) {
    console.error('Failed to get submenus:', error);
    return NextResponse.json({ error: 'Failed to retrieve submenus' }, { status: 500 });
  }
}
