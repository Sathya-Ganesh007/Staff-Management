'use client';

import { useEffect, useState, useCallback } from 'react';
import { format } from 'date-fns';
import { Download, FileText, MessageCircle, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Staff, SalaryCalculation } from '@/types';

interface ReportEntry {
  staff: Staff;
  calc: SalaryCalculation;
}

interface ReportData {
  month: number;
  year: number;
  report: ReportEntry[];
}

export default function ReportsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/reports?month=${month}&year=${year}`);
    if (!res.ok) { toast.error('Failed to load report'); setLoading(false); return; }
    setData(await res.json());
    setLoading(false);
  }, [month, year]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const downloadAllPDF = async () => {
    if (!data?.report.length) return;
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const doc = new jsPDF();
    const primary: [number, number, number] = [30, 111, 219];
    const monthLabel = format(new Date(year, month - 1), 'MMMM yyyy');

    doc.setFillColor(...primary);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Payment Report', 14, 14);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(monthLabel, 14, 22);

    autoTable(doc, {
      startY: 36,
      head: [['Name', 'Role', 'Gross', 'Allowances', 'Deductions', 'Net Payable', 'Paid', 'Balance']],
      body: data.report.map(({ staff, calc }) => [
        staff.name,
        staff.role,
        `₹${calc.grossSalary.toLocaleString('en-IN')}`,
        `₹${calc.totalAllowances.toLocaleString('en-IN')}`,
        `₹${calc.totalDeductions.toLocaleString('en-IN')}`,
        `₹${calc.netPayable.toLocaleString('en-IN')}`,
        `₹${calc.totalPayments.toLocaleString('en-IN')}`,
        `₹${calc.closingBalance.toLocaleString('en-IN')}`,
      ]),
      headStyles: { fillColor: primary },
      styles: { fontSize: 8 },
      didParseCell(d) {
        if (d.column.index === 7 && d.section === 'body') {
          const val = data.report[d.row.index]?.calc.closingBalance ?? 0;
          d.cell.styles.textColor = val >= 0 ? [16, 185, 129] : [239, 68, 68];
          d.cell.styles.fontStyle = 'bold';
        }
      },
      margin: { left: 10, right: 10 },
    });

    const totalNet = data.report.reduce((s, { calc }) => s + calc.netPayable, 0);
    const totalPaid = data.report.reduce((s, { calc }) => s + calc.totalPayments, 0);
    const totalBalance = data.report.reduce((s, { calc }) => s + calc.closingBalance, 0);
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Net Payable: ₹${totalNet.toLocaleString('en-IN')}`, 14, finalY);
    doc.text(`Total Paid: ₹${totalPaid.toLocaleString('en-IN')}`, 14, finalY + 7);
    doc.setTextColor(totalBalance >= 0 ? 16 : 239, totalBalance >= 0 ? 185 : 68, totalBalance >= 0 ? 129 : 68);
    doc.text(`Total Pending: ₹${totalBalance.toLocaleString('en-IN')}`, 14, finalY + 14);

    doc.save(`payment-report-${monthLabel}.pdf`);
  };

  const shareWhatsApp = (entry: ReportEntry) => {
    const { staff, calc } = entry;
    const monthLabel = format(new Date(year, month - 1), 'MMMM yyyy');
    const msg = encodeURIComponent(
      `*Payment Summary — ${monthLabel}*\n\n${staff.name}\nNet Payable: ₹${calc.netPayable.toLocaleString('en-IN')}\nPaid: ₹${calc.totalPayments.toLocaleString('en-IN')}\n*Balance: ₹${calc.closingBalance.toLocaleString('en-IN')}*`
    );
    const phone = staff.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const totals = data?.report.reduce(
    (acc, { calc }) => ({
      netPayable: acc.netPayable + calc.netPayable,
      paid: acc.paid + calc.totalPayments,
      balance: acc.balance + calc.closingBalance,
    }),
    { netPayable: 0, paid: 0, balance: 0 }
  );

  return (
    <div className="pt-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Reports</h1>
          <p className="text-gray-500 text-sm">{data?.report.length ?? 0} staff members</p>
        </div>
        <button
          onClick={downloadAllPDF}
          disabled={!data?.report.length}
          className="flex items-center gap-2 px-4 py-2 bg-[#1E6FDB] text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-40 transition"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </button>
      </div>

      {/* Month selector */}
      <div className="flex gap-3 flex-wrap">
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>{format(new Date(2024, m - 1), 'MMMM')}</option>
          ))}
        </select>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
          {[year - 1, year, year + 1].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Totals summary */}
      {totals && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Payable',  value: totals.netPayable, color: 'text-[#1E6FDB]' },
            { label: 'Total Paid',     value: totals.paid,       color: 'text-green-600' },
            { label: 'Total Pending',  value: totals.balance,    color: totals.balance >= 0 ? 'text-green-600' : 'text-red-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
              <p className={`text-xl font-bold ${color}`}>₹{value.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-14 bg-gray-200 rounded-xl" />)}
        </div>
      ) : !data?.report.length ? (
        <div className="flex flex-col items-center py-16 text-gray-400">
          <BarChart2 className="w-14 h-14 opacity-20 mb-3" />
          <p className="text-base font-medium">No data for this period</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.report.map(({ staff, calc }) => (
            <div key={staff.id} className="bg-white rounded-2xl border border-gray-200 p-4">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{staff.name}</p>
                  <p className="text-xs text-gray-500">{staff.role} · {staff.phone}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => shareWhatsApp({ staff, calc })} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 transition">
                    <MessageCircle className="w-3.5 h-3.5" /> Share
                  </button>
                  <button
                    onClick={async () => {
                      const { default: jsPDF } = await import('jspdf');
                      const { default: autoTable } = await import('jspdf-autotable');
                      const doc = new jsPDF();
                      const primary: [number, number, number] = [30, 111, 219];
                      doc.setFillColor(...primary);
                      doc.rect(0, 0, 210, 28, 'F');
                      doc.setTextColor(255, 255, 255);
                      doc.setFontSize(14);
                      doc.text(`Salary Slip — ${format(new Date(year, month - 1), 'MMMM yyyy')}`, 14, 16);
                      doc.setFontSize(10);
                      doc.text(staff.name, 14, 23);
                      autoTable(doc, {
                        startY: 36,
                        head: [['Item', 'Amount']],
                        body: [
                          ['Gross Salary', `₹${calc.grossSalary.toLocaleString('en-IN')}`],
                          ['+ Allowances', `₹${calc.totalAllowances.toLocaleString('en-IN')}`],
                          ['- Deductions', `₹${calc.totalDeductions.toLocaleString('en-IN')}`],
                          ['Net Payable',  `₹${calc.netPayable.toLocaleString('en-IN')}`],
                          ['Paid',         `₹${calc.totalPayments.toLocaleString('en-IN')}`],
                          ['Balance',      `₹${calc.closingBalance.toLocaleString('en-IN')}`],
                        ],
                        headStyles: { fillColor: primary },
                        margin: { left: 14, right: 14 },
                      });
                      doc.save(`slip-${staff.name}-${format(new Date(year, month - 1), 'MMM-yyyy')}.pdf`);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1E6FDB] text-white text-xs rounded-lg hover:bg-blue-700 transition"
                  >
                    <FileText className="w-3.5 h-3.5" /> Slip
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
                <div className="bg-gray-50 rounded-xl p-2.5">
                  <p className="font-semibold text-gray-800">₹{calc.grossSalary.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">Gross</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-2.5">
                  <p className="font-semibold text-[#1E6FDB]">₹{calc.netPayable.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">Net Payable</p>
                </div>
                <div className="bg-green-50 rounded-xl p-2.5">
                  <p className="font-semibold text-green-600">₹{calc.totalPayments.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">Paid</p>
                </div>
                <div className={`rounded-xl p-2.5 ${calc.closingBalance >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                  <p className={`font-semibold ${calc.closingBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{calc.closingBalance.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500">Balance</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
