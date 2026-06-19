import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { StaffSchema } from '@/lib/validations';
import { sanitizeString } from '@/lib/sanitize';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  try {
    const staff = await prisma.staff.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(staff);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  try {
    const body = await req.json();
    const parsed = StaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }
    const { name, phone, role, baseSalary, joiningDate } = parsed.data;
    const staff = await prisma.staff.create({
      data: {
        name: sanitizeString(name),
        phone: sanitizeString(phone),
        role,
        baseSalary,
        joiningDate: new Date(joiningDate),
      },
    });
    return NextResponse.json(staff, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create staff' }, { status: 500 });
  }
}
