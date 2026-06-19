'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { ArrowLeft, Phone, Calendar, Plus, X, IndianRupee, TrendingUp, TrendingDown, CreditCard, Wallet } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { PaymentSchema, DeductionSchema, AllowanceSchema, LoanSchema } from '@/lib/validations';
import type { PaymentInput, DeductionInput, AllowanceInput, LoanInput } from '@/lib/validations';
import SalarySlip from '@/components/SalarySlip';
import type { Staff, SalaryCalculation, Payment, Deduction, Allowance, Loan } from '@/types';

type ActiveForm = 'payment' | 'deduction' | 'allowance' | 'loan' | null;

export default function StaffDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [staff, setStaff] = useState<Staff | null>(null);
  const [calc, setCalc] = useState<SalaryCalculation | null>(null);
  const [transactions, setTransactions] = useState<{ payments: Payment[]; deductions: Deduction[]; allowances: Allowance[]; loans: Loan[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeForm, setActiveForm] = useState<ActiveForm>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [staffRes, calcRes] = await Promise.all([
      fetch(`/api/staff/${id}`),
      fetch(`/api/salary?staffId=${id}&month=${month}&year=${year}`),
    ]);
    const staffData = await staffRes.json();
    const calcData = await calcRes.json();
    setStaff(staffData);
    setCalc(calcData);
    setTransactions({ payments: staffData.payments, deductions: staffData.deductions, allowances: staffData.allowances, loans: staffData.loans });
    setLoading(false);
  }, [id, month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const paymentForm = useForm<PaymentInput>({ resolver: zodResolver(PaymentSchema), defaultValues: { staffId: id, type: 'ADVANCE', date: format(new Date(), 'yyyy-MM-dd') } });
  const deductionForm = useForm<DeductionInput>({ resolver: zodResolver(DeductionSchema), defaultValues: { staffId: id, type: 'PF', date: format(new Date(), 'yyyy-MM-dd') } });
  const allowanceForm = useForm<AllowanceInput>({ resolver: zodResolver(AllowanceSchema), defaultValues: { staffId: id, type: 'ALLOWANCE', date: format(new Date(), 'yyyy-MM-dd') } });
  const loanForm = useForm<LoanInput>({ resolver: zodResolver(LoanSchema), defaultValues: { staffId: id, date: format(new Date(), 'yyyy-MM-dd') } });

  const submitForm = async (url: string, data: unknown, label: string) => {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) { toast.error(`Failed to add ${label}`); return; }
    toast.success(`${label} added`);
    setActiveForm(null);
    fetchData();
  };

  if (loading || !staff) {
    return (
      <div className="pt-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-2xl" />)}
          </div>
        </div>
      </div>
    );
  }

  const finCards = [
    { label: 'Net Payable',     value: calc?.netPayable ?? 0,     icon: IndianRupee, color: 'text-[#1E6FDB]',  bg: 'bg-blue-50' },
    { label: 'Payments Made',   value: calc?.totalPayments ?? 0,  icon: CreditCard,  color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Closing Balance', value: calc?.closingBalance ?? 0, icon: Wallet,      color: (calc?.closingBalance ?? 0) >= 0 ? 'text-green-600' : 'text-red-600', bg: (calc?.closingBalance ?? 0) >= 0 ? 'bg-green-50' : 'bg-red-50' },
    { label: 'Pending Loan',    value: calc?.pendingLoan ?? 0,    icon: TrendingDown, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="pt-6 space-y-5">
      {/* Back + header */}
      <div>
        <Link href="/staff" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#1E6FDB] mb-4 transition">
          <ArrowLeft className="w-4 h-4" /> Back to Staff
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{staff.name}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 flex-wrap">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${staff.role === 'MONTHLY' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{staff.role}</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{staff.phone}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{format(new Date(staff.joiningDate), 'dd MMM yyyy')}</span>
            </div>
          </div>
          <SalarySlip staff={staff} calc={calc!} month={month} year={year} />
        </div>
      </div>

      {/* Month selector */}
      <div className="flex gap-3">
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>{format(new Date(2024, m - 1), 'MMMM')}</option>
          ))}
        </select>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
          {[year - 1, year, year + 1].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Financial cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {finCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4">
            <div className={`inline-flex p-2 rounded-xl ${bg} mb-2`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className={`text-xl font-bold ${color}`}>₹{value.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Attendance summary */}
      {calc && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Attendance This Month</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
            {[
              { label: 'Working', value: calc.workingDays },
              { label: 'Present', value: calc.presentDays, color: 'text-green-600' },
              { label: 'Absent',  value: calc.absentDays,  color: 'text-red-600' },
              { label: 'Half Day',value: calc.halfDays,    color: 'text-yellow-600' },
              { label: 'OT Hrs',  value: calc.overtimeHours, color: 'text-blue-600' },
              { label: 'Less Hrs',value: calc.lessHours,   color: 'text-orange-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="p-2">
                <p className={`text-xl font-bold ${color ?? 'text-gray-800'}`}>{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-3 text-center text-sm">
            <div><span className="text-gray-500">Gross:</span> <span className="font-semibold">₹{calc.grossSalary.toLocaleString('en-IN')}</span></div>
            <div><span className="text-gray-500">+ Allowances:</span> <span className="font-semibold text-green-600">₹{calc.totalAllowances.toLocaleString('en-IN')}</span></div>
            <div><span className="text-gray-500">- Deductions:</span> <span className="font-semibold text-red-600">₹{calc.totalDeductions.toLocaleString('en-IN')}</span></div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'payment' as ActiveForm, label: 'Add Payment', icon: CreditCard, color: 'bg-green-500 hover:bg-green-600' },
          { key: 'allowance' as ActiveForm, label: 'Add Allowance', icon: TrendingUp, color: 'bg-blue-500 hover:bg-blue-600' },
          { key: 'deduction' as ActiveForm, label: 'Add Deduction', icon: TrendingDown, color: 'bg-red-500 hover:bg-red-600' },
          { key: 'loan' as ActiveForm, label: 'Add Loan', icon: Wallet, color: 'bg-orange-500 hover:bg-orange-600' },
        ].map(({ key, label, icon: Icon, color }) => (
          <button key={key} onClick={() => setActiveForm(key)} className={`flex items-center gap-2 px-4 py-2 ${color} text-white rounded-xl text-sm font-medium transition`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Transactions */}
      {transactions && (
        <div className="grid sm:grid-cols-2 gap-4">
          <TransactionList title="Payments" items={transactions.payments.map((p) => ({ id: p.id, label: p.type, amount: p.amount, date: p.date, positive: true }))} />
          <TransactionList title="Deductions" items={transactions.deductions.map((d) => ({ id: d.id, label: d.type, amount: d.amount, date: d.date, positive: false }))} />
          <TransactionList title="Allowances" items={transactions.allowances.map((a) => ({ id: a.id, label: a.type, amount: a.amount, date: a.date, positive: true }))} />
          <TransactionList title="Loans" items={transactions.loans.map((l) => ({ id: l.id, label: l.description ?? 'Loan', amount: l.amount, date: l.date, positive: false, extra: `Paid: ₹${l.paidAmount.toLocaleString('en-IN')}` }))} />
        </div>
      )}

      {/* Slide-in forms */}
      {activeForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold capitalize">
                {activeForm === 'payment' ? 'Add Payment' : activeForm === 'deduction' ? 'Add Deduction' : activeForm === 'allowance' ? 'Add Allowance' : 'Add Loan'}
              </h2>
              <button onClick={() => setActiveForm(null)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>

            {activeForm === 'payment' && (
              <form onSubmit={paymentForm.handleSubmit((d) => submitForm('/api/salary/payment', { ...d, staffId: id }, 'Payment'))} className="space-y-4">
                <FormField label="Amount (₹)" error={paymentForm.formState.errors.amount?.message}><input {...paymentForm.register('amount', { valueAsNumber: true })} type="number" min={0} className="field" /></FormField>
                <FormField label="Type"><select {...paymentForm.register('type')} className="field"><option value="ADVANCE">Advance</option><option value="SALARY">Salary</option><option value="BONUS">Bonus</option></select></FormField>
                <FormField label="Date"><input {...paymentForm.register('date')} type="date" className="field" /></FormField>
                <FormField label="Description (optional)"><input {...paymentForm.register('description')} maxLength={500} className="field" /></FormField>
                <SubmitRow onCancel={() => setActiveForm(null)} loading={paymentForm.formState.isSubmitting} />
              </form>
            )}

            {activeForm === 'deduction' && (
              <form onSubmit={deductionForm.handleSubmit((d) => submitForm('/api/salary/deduction', { ...d, staffId: id }, 'Deduction'))} className="space-y-4">
                <FormField label="Amount (₹)" error={deductionForm.formState.errors.amount?.message}><input {...deductionForm.register('amount', { valueAsNumber: true })} type="number" min={0} className="field" /></FormField>
                <FormField label="Type"><select {...deductionForm.register('type')} className="field"><option value="PF">PF</option><option value="ESI">ESI</option><option value="OTHER">Other</option></select></FormField>
                <FormField label="Date"><input {...deductionForm.register('date')} type="date" className="field" /></FormField>
                <FormField label="Description (optional)"><input {...deductionForm.register('description')} maxLength={500} className="field" /></FormField>
                <SubmitRow onCancel={() => setActiveForm(null)} loading={deductionForm.formState.isSubmitting} />
              </form>
            )}

            {activeForm === 'allowance' && (
              <form onSubmit={allowanceForm.handleSubmit((d) => submitForm('/api/salary/allowance', { ...d, staffId: id }, 'Allowance'))} className="space-y-4">
                <FormField label="Amount (₹)" error={allowanceForm.formState.errors.amount?.message}><input {...allowanceForm.register('amount', { valueAsNumber: true })} type="number" min={0} className="field" /></FormField>
                <FormField label="Type"><select {...allowanceForm.register('type')} className="field"><option value="ALLOWANCE">Allowance</option><option value="BONUS">Bonus</option></select></FormField>
                <FormField label="Date"><input {...allowanceForm.register('date')} type="date" className="field" /></FormField>
                <FormField label="Description (optional)"><input {...allowanceForm.register('description')} maxLength={500} className="field" /></FormField>
                <SubmitRow onCancel={() => setActiveForm(null)} loading={allowanceForm.formState.isSubmitting} />
              </form>
            )}

            {activeForm === 'loan' && (
              <form onSubmit={loanForm.handleSubmit((d) => submitForm('/api/salary/loan', { ...d, staffId: id }, 'Loan'))} className="space-y-4">
                <FormField label="Loan Amount (₹)" error={loanForm.formState.errors.amount?.message}><input {...loanForm.register('amount', { valueAsNumber: true })} type="number" min={0} className="field" /></FormField>
                <FormField label="Already Paid (₹)"><input {...loanForm.register('paidAmount', { valueAsNumber: true })} type="number" min={0} defaultValue={0} className="field" /></FormField>
                <FormField label="Date"><input {...loanForm.register('date')} type="date" className="field" /></FormField>
                <FormField label="Description (optional)"><input {...loanForm.register('description')} maxLength={500} className="field" /></FormField>
                <SubmitRow onCancel={() => setActiveForm(null)} loading={loanForm.formState.isSubmitting} />
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="mt-1 [&_.field]:w-full [&_.field]:px-3 [&_.field]:py-2.5 [&_.field]:border [&_.field]:border-gray-300 [&_.field]:rounded-xl [&_.field]:text-sm [&_.field]:focus:outline-none [&_.field]:focus:ring-2 [&_.field]:focus:ring-[#1E6FDB]">
        {children}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function SubmitRow({ onCancel, loading }: { onCancel: () => void; loading: boolean }) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onCancel} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50 transition">Cancel</button>
      <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-[#1E6FDB] text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition">
        {loading ? 'Saving…' : 'Save'}
      </button>
    </div>
  );
}

function TransactionList({ title, items }: { title: string; items: { id: string; label: string; amount: number; date: string; positive: boolean; extra?: string }[] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">No {title.toLowerCase()} yet</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{format(new Date(item.date), 'dd MMM yyyy')} {item.extra ? `· ${item.extra}` : ''}</p>
              </div>
              <span className={`text-sm font-semibold ${item.positive ? 'text-green-600' : 'text-red-600'}`}>
                {item.positive ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
