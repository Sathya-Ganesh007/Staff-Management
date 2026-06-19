import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AttendanceSchema } from '@/lib/validations';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const staffId = searchParams.get('staffId');
  const month = searchParams.get('month');
  const year = searchParams.get('year');

  try {
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      const records = await prisma.attendance.findMany({
        where: { date: { gte: start, lt: end } },
        include: { staff: { select: { id: true, name: true, role: true } } },
      });
      return NextResponse.json(records);
    }

    if (staffId && month && year) {
      const m = parseInt(month);
      const y = parseInt(year);
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);
      const records = await prisma.attendance.findMany({
        where: { staffId, date: { gte: start, lt: end } },
      });
      return NextResponse.json(records);
    }

    return NextResponse.json({ error: 'Provide date or staffId+month+year' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = AttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }

    const { staffId, date, status, punchIn, punchOut, overtimeHours, lessHours } = parsed.data;
    const dateObj = new Date(date);

    const record = await prisma.attendance.upsert({
      where: { staffId_date: { staffId, date: dateObj } },
      create: {
        staffId,
        date: dateObj,
        status,
        punchIn: punchIn ? new Date(punchIn) : null,
        punchOut: punchOut ? new Date(punchOut) : null,
        overtimeHours: overtimeHours ?? 0,
        lessHours: lessHours ?? 0,
      },
      update: {
        status,
        punchIn: punchIn ? new Date(punchIn) : null,
        punchOut: punchOut ? new Date(punchOut) : null,
        overtimeHours: overtimeHours ?? 0,
        lessHours: lessHours ?? 0,
      },
    });
    return NextResponse.json(record, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save attendance' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const body = await req.json() as { id: string; punchIn?: string; punchOut?: string; status?: string };
    if (!body.id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const record = await prisma.attendance.update({
      where: { id: body.id },
      data: {
        ...(body.punchIn !== undefined && { punchIn: body.punchIn ? new Date(body.punchIn) : null }),
        ...(body.punchOut !== undefined && { punchOut: body.punchOut ? new Date(body.punchOut) : null }),
        ...(body.status !== undefined && { status: body.status as 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'PAID_LEAVE' }),
      },
    });
    return NextResponse.json(record);
  } catch {
    return NextResponse.json({ error: 'Failed to update attendance' }, { status: 500 });
  }
}
