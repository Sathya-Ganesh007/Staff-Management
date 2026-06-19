import { getDaysInMonth } from 'date-fns';
import type { Attendance, Staff, Payment, Deduction, Allowance, Loan, SalaryCalculation } from '@/types';

export function calculateMonthlySalary(
  staff: Staff,
  attendances: Attendance[],
  payments: Payment[],
  deductions: Deduction[],
  allowances: Allowance[],
  loans: Loan[],
  month: number,
  year: number
): SalaryCalculation {
  const workingDays = getDaysInMonth(new Date(year, month - 1));

  let presentDays = 0;
  let absentDays = 0;
  let halfDays = 0;
  let paidLeaveDays = 0;
  let overtimeHours = 0;
  let lessHours = 0;

  for (const att of attendances) {
    switch (att.status) {
      case 'PRESENT':      presentDays++; break;
      case 'ABSENT':       absentDays++;  break;
      case 'HALF_DAY':     halfDays++;    break;
      case 'PAID_LEAVE':   paidLeaveDays++; break;
    }
    overtimeHours += att.overtimeHours;
    lessHours     += att.lessHours;
  }

  const effectiveDays = presentDays + paidLeaveDays + halfDays * 0.5;
  const dailyRate     = staff.baseSalary / workingDays;

  let grossSalary: number;

  if (staff.role === 'MONTHLY') {
    const overtimePay = (dailyRate / 8) * overtimeHours;
    const lessPay     = (dailyRate / 8) * lessHours;
    grossSalary       = effectiveDays * dailyRate + overtimePay - lessPay;
  } else {
    // HOURLY — baseSalary is the hourly rate
    const totalHours = effectiveDays * 8 + overtimeHours - lessHours;
    grossSalary      = totalHours * staff.baseSalary;
  }

  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0);
  const totalAllowances = allowances.reduce((s, a) => s + a.amount, 0);
  const totalPayments   = payments.reduce((s, p) => s + p.amount, 0);
  const pendingLoan     = loans.reduce((s, l) => s + (l.amount - l.paidAmount), 0);

  const netPayable     = grossSalary + totalAllowances - totalDeductions;
  const closingBalance = netPayable - totalPayments;

  const round = (n: number) => Math.round(n * 100) / 100;

  return {
    grossSalary:      round(grossSalary),
    totalDeductions:  round(totalDeductions),
    totalAllowances:  round(totalAllowances),
    totalPayments:    round(totalPayments),
    pendingLoan:      round(pendingLoan),
    netPayable:       round(netPayable),
    closingBalance:   round(closingBalance),
    workingDays,
    presentDays,
    absentDays,
    halfDays,
    paidLeaveDays,
    overtimeHours:    round(overtimeHours),
    lessHours:        round(lessHours),
  };
}
