import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DeductionSchema } from '@/lib/validations';
import { sanitizeString } from '@/lib/sanitize';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  try {
    const body = await req.json();
    const parsed = DeductionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }
    const { staffId, amount, date, type, description } = parsed.data;
    const deduction = await prisma.deduction.create({
      data: { staffId, amount, date: new Date(date), type, description: description ? sanitizeString(description) : null },
    });
    return NextResponse.json(deduction, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to add deduction' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  try {
    await prisma.deduction.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete deduction' }, { status: 500 });
  }
}
