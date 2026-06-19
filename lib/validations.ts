import { z } from 'zod';

export const StaffSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  phone: z
    .string()
    .min(10, 'Phone must be at least 10 digits')
    .max(15, 'Phone too long')
    .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number'),
  role: z.enum(['HOURLY', 'MONTHLY']),
  baseSalary: z
    .number({ invalid_type_error: 'Base salary must be a number' })
    .positive('Salary must be positive')
    .max(10_000_000, 'Salary too high'),
  joiningDate: z.string().min(1, 'Joining date is required'),
});

export type StaffInput = z.infer<typeof StaffSchema>;

export const AttendanceSchema = z.object({
  staffId: z.string().min(1, 'Staff ID required'),
  date: z.string().min(1, 'Date required'),
  status: z.enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'PAID_LEAVE']),
  punchIn: z.string().nullable().optional(),
  punchOut: z.string().nullable().optional(),
  overtimeHours: z.number().min(0).max(24).default(0),
  lessHours: z.number().min(0).max(24).default(0),
});

export type AttendanceInput = z.infer<typeof AttendanceSchema>;

export const PaymentSchema = z.object({
  staffId: z.string().min(1, 'Staff ID required'),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive')
    .max(10_000_000),
  date: z.string().min(1, 'Date required'),
  description: z.string().max(500).optional(),
  type: z.enum(['SALARY', 'ADVANCE', 'BONUS']),
});

export type PaymentInput = z.infer<typeof PaymentSchema>;

export const DeductionSchema = z.object({
  staffId: z.string().min(1, 'Staff ID required'),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive')
    .max(10_000_000),
  date: z.string().min(1, 'Date required'),
  type: z.enum(['PF', 'ESI', 'OTHER']),
  description: z.string().max(500).optional(),
});

export type DeductionInput = z.infer<typeof DeductionSchema>;

export const AllowanceSchema = z.object({
  staffId: z.string().min(1, 'Staff ID required'),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive')
    .max(10_000_000),
  date: z.string().min(1, 'Date required'),
  type: z.enum(['BONUS', 'ALLOWANCE']),
  description: z.string().max(500).optional(),
});

export type AllowanceInput = z.infer<typeof AllowanceSchema>;

export const LoanSchema = z.object({
  staffId: z.string().min(1, 'Staff ID required'),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive')
    .max(10_000_000),
  date: z.string().min(1, 'Date required'),
  paidAmount: z.number().min(0).default(0),
  description: z.string().max(500).optional(),
});

export type LoanInput = z.infer<typeof LoanSchema>;
