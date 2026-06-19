import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateMonthlySalary } from '@/lib/salaryCalc';
import { checkRateLimit } from '@/lib/rateLimit';
import type { Staff, Attendance, Payment, Deduction, Allowance, Loan } from '@/types';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const { searchParams } = new URL(req.url);
  const staffId = searchParams.get('staffId');
  const month = parseInt(searchParams.get('month') ?? '0');
  const year = parseInt(searchParams.get('year') ?? '0');

  if (!staffId || !month || !year) {
    return NextResponse.json({ error: 'staffId, month and year required' }, { status: 400 });
  }

  try {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const [staffRaw, attendancesRaw, payments, deductions, allowances, loans] = await Promise.all([
      prisma.staff.findUnique({ where: { id: staffId } }),
      prisma.attendance.findMany({ where: { staffId, date: { gte: start, lt: end } } }),
      prisma.payment.findMany({ where: { staffId, date: { gte: start, lt: end } } }),
      prisma.deduction.findMany({ where: { staffId, date: { gte: start, lt: end } } }),
      prisma.allowance.findMany({ where: { staffId, date: { gte: start, lt: end } } }),
      prisma.loan.findMany({ where: { staffId } }),
    ]);

    if (!staffRaw) return NextResponse.json({ error: 'Staff not found' }, { status: 404 });

    const staff = { ...staffRaw, joiningDate: staffRaw.joiningDate.toISOString(), createdAt: staffRaw.createdAt.toISOString() } as Staff;
    const attendances = attendancesRaw.map((a) => ({ ...a, date: a.date.toISOString(), punchIn: a.punchIn?.toISOString() ?? null, punchOut: a.punchOut?.toISOString() ?? null })) as Attendance[];

    const calc = calculateMonthlySalary(
      staff,
      attendances,
      payments as Payment[],
      deductions as Deduction[],
      allowances as Allowance[],
      loans as Loan[],
      month,
      year,
    );

    return NextResponse.json(calc);
  } catch {
    return NextResponse.json({ error: 'Failed to calculate salary' }, { status: 500 });
  }
}
