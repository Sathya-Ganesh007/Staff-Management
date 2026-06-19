export type StaffRole = 'HOURLY' | 'MONTHLY';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'PAID_LEAVE';
export type PaymentType = 'SALARY' | 'ADVANCE' | 'BONUS';
export type DeductionType = 'PF' | 'ESI' | 'OTHER';
export type AllowanceType = 'BONUS' | 'ALLOWANCE';

export interface Staff {
  id: string;
  name: string;
  phone: string;
  role: StaffRole;
  baseSalary: number;
  joiningDate: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  staffId: string;
  date: string;
  status: AttendanceStatus;
  punchIn: string | null;
  punchOut: string | null;
  overtimeHours: number;
  lessHours: number;
}

export interface Payment {
  id: string;
  staffId: string;
  amount: number;
  date: string;
  description: string | null;
  type: PaymentType;
}

export interface Deduction {
  id: string;
  staffId: string;
  amount: number;
  date: string;
  type: DeductionType;
  description: string | null;
}

export interface Allowance {
  id: string;
  staffId: string;
  amount: number;
  date: string;
  type: AllowanceType;
  description: string | null;
}

export interface Loan {
  id: string;
  staffId: string;
  amount: number;
  date: string;
  paidAmount: number;
  description: string | null;
}

export interface StaffWithDetails extends Staff {
  attendance: Attendance[];
  payments: Payment[];
  deductions: Deduction[];
  allowances: Allowance[];
  loans: Loan[];
}

export interface SalaryCalculation {
  grossSalary: number;
  totalDeductions: number;
  totalAllowances: number;
  totalPayments: number;
  pendingLoan: number;
  netPayable: number;
  closingBalance: number;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  paidLeaveDays: number;
  overtimeHours: number;
  lessHours: number;
}

export interface DashboardStats {
  totalStaff: number;
  presentToday: number;
  absentToday: number;
  halfDayToday: number;
  paidLeaveToday: number;
  monthlyData: MonthlyChartData[];
}

export interface MonthlyChartData {
  month: string;
  salary: number;
  payments: number;
}

export interface ApiError {
  error: string;
  details?: unknown;
}
