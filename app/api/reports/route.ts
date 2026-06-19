import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateMonthlySalary } from '@/lib/salaryCalc';
import { checkRateLimit } from '@/lib/rateLimit';
import type { Staff, Attendance, Payment, Deduction, Allowance, Loan } from '@/types';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get('month') ?? `${new Date().getMonth() + 1}`);
  const year = parseInt(searchParams.get('year') ?? `${new Date().getFullYear()}`);

  try {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const allStaff = await prisma.staff.findMany({
      include: {
        attendance: { where: { date: { gte: start, lt: end } } },
        payments: { where: { date: { gte: start, lt: end } } },
        deductions: { where: { date: { gte: start, lt: end } } },
        allowances: { where: { date: { gte: start, lt: end } } },
        loans: true,
      },
      orderBy: { name: 'asc' },
    });

    const report = allStaff.map((s) => {
      const staff: Staff = { ...s, joiningDate: s.joiningDate.toISOString(), createdAt: s.createdAt.toISOString() };
      const attendances = s.attendance.map((a) => ({ ...a, date: a.date.toISOString(), punchIn: a.punchIn?.toISOString() ?? null, punchOut: a.punchOut?.toISOString() ?? null })) as Attendance[];
      const calc = calculateMonthlySalary(staff, attendances, s.payments as Payment[], s.deductions as Deduction[], s.allowances as Allowance[], s.loans as Loan[], month, year);
      return { staff, calc };
    });

    return NextResponse.json({ month, year, report });
  } catch {
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
