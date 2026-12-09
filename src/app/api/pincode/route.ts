import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pin = searchParams.get('pin');

  if (!pin || pin.length !== 6 || !/^[1-9][0-9]{5}$/.test(pin)) {
    return NextResponse.json({ error: 'Please enter a valid 6-digit pincode.' }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      next: { revalidate: 86400 }, // Cache for 24h
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to query India Post service.' }, { status: 502 });
    }

    const data = await res.json();
    if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
      const office = data[0].PostOffice[0];
      return NextResponse.json({
        success: true,
        district: office.District || office.Name || '',
        state: office.State || '',
        city: office.District || office.Block || office.Name || '',
        places: data[0].PostOffice.map((p: any) => p.Name).slice(0, 5),
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Pincode not found in India Post directory.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unable to reach postal lookup service.' }, { status: 500 });
  }
}
