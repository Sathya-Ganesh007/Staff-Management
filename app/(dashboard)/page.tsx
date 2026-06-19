import { prisma } from '@/lib/prisma';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';
import SalaryChart from '@/components/SalaryChart';
import Link from 'next/link';
import type { MonthlyChartData } from '@/types';

async function getDashboardData() {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const [totalStaff, todayAttendance] = await Promise.all([
    prisma.staff.count(),
    prisma.attendance.findMany({
      where: { date: { gte: todayStart, lt: todayEnd } },
    }),
  ]);

  const presentToday    = todayAttendance.filter((a) => a.status === 'PRESENT').length;
  const absentToday     = todayAttendance.filter((a) => a.status === 'ABSENT').length;
  const halfDayToday    = todayAttendance.filter((a) => a.status === 'HALF_DAY').length;
  const paidLeaveToday  = todayAttendance.filter((a) => a.status === 'PAID_LEAVE').length;

  // Last 6 months salary chart data
  const chartData: MonthlyChartData[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(today, i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);

    const [payments, staff] = await Promise.all([
      prisma.payment.aggregate({ where: { date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.staff.count(),
    ]);

    // Rough salary estimate: average staff × average salary proxy
    const allStaff = await prisma.staff.findMany({ select: { baseSalary: true } });
    const avgSalary = allStaff.length ? allStaff.reduce((s, st) => s + st.baseSalary, 0) / allStaff.length : 0;

    chartData.push({
      month: format(d, 'MMM yy'),
      salary: Math.round(avgSalary * staff),
      payments: payments._sum.amount ?? 0,
    });
  }

  return { totalStaff, presentToday, absentToday, halfDayToday, paidLeaveToday, chartData };
}

export default async function DashboardPage() {
  const { totalStaff, presentToday, absentToday, halfDayToday, paidLeaveToday, chartData } = await getDashboardData();

  const stats = [
    { label: 'Total Staff', value: totalStaff,     icon: Users,      color: 'bg-blue-50 text-[#1E6FDB]',   border: 'border-blue-200' },
    { label: 'Present Today', value: presentToday,  icon: UserCheck,  color: 'bg-green-50 text-green-600',  border: 'border-green-200' },
    { label: 'Absent Today',  value: absentToday,   icon: UserX,      color: 'bg-red-50 text-red-600',      border: 'border-red-200' },
    { label: 'Half Day',      value: halfDayToday,  icon: Clock,      color: 'bg-yellow-50 text-yellow-600',border: 'border-yellow-200' },
  ];

  const recentStaff = await prisma.staff.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, role: true, baseSalary: true } });

  return (
    <div className="pt-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-2xl border ${border} p-5`}>
            <div className={`inline-flex p-2.5 rounded-xl ${color} mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Paid Leave notice */}
      {paidLeaveToday > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-700">
          {paidLeaveToday} staff on Paid Leave today
        </div>
      )}

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Monthly Salary Overview (Last 6 Months)</h2>
        <SalaryChart data={chartData} />
      </div>

      {/* Recent staff */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Recent Staff</h2>
          <Link href="/staff" className="text-sm text-[#1E6FDB] hover:underline">View all →</Link>
        </div>
        {recentStaff.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No staff added yet</p>
            <Link href="/staff" className="text-[#1E6FDB] text-sm hover:underline mt-2 inline-block">Add your first staff member →</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentStaff.map((s) => (
              <Link key={s.id} href={`/staff/${s.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.role}</p>
                </div>
                <p className="text-sm font-semibold text-gray-700">₹{s.baseSalary.toLocaleString('en-IN')}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
