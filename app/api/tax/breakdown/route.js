import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { calculateTaxBreakdown, TaxCalculationError } from '@/lib/tax';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { items } = await req.json();
    if (!Array.isArray(items) || items.length > 200) {
      return NextResponse.json({ error: 'Invalid items for tax calculation' }, { status: 400 });
    }

    await dbConnect();
    const settings = await Settings.findOne({ key: 'global' }).lean();
    if (!settings) {
      return NextResponse.json({ error: 'Store tax settings are not configured' }, { status: 500 });
    }

    const breakdown = calculateTaxBreakdown(items, settings);
    return NextResponse.json(
      breakdown,
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    if (error instanceof TaxCalculationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Tax breakdown calculation error:', error);
    return NextResponse.json({ error: 'Could not calculate tax breakdown' }, { status: 500 });
  }
}
