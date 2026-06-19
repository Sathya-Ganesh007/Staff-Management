import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { StaffSchema } from '@/lib/validations';
import { sanitizeString } from '@/lib/sanitize';
import { checkRateLimit } from '@/lib/rateLimit';

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteCtx) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const { id } = await ctx.params;
  try {
    const staff = await prisma.staff.findUnique({
      where: { id },
      include: { attendance: true, payments: true, deductions: true, allowances: true, loans: true },
    });
    if (!staff) return NextResponse.json({ error: 'Staff not found' }, { status: 404 });
    return NextResponse.json(staff);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, ctx: RouteCtx) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = StaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }
    const { name, phone, role, baseSalary, joiningDate } = parsed.data;
    const staff = await prisma.staff.update({
      where: { id },
      data: {
        name: sanitizeString(name),
        phone: sanitizeString(phone),
        role,
        baseSalary,
        joiningDate: new Date(joiningDate),
      },
    });
    return NextResponse.json(staff);
  } catch {
    return NextResponse.json({ error: 'Failed to update staff' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteCtx) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const { id } = await ctx.params;
  try {
    await prisma.staff.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete staff' }, { status: 500 });
  }
}
