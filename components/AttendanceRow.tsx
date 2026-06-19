'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { LogIn, LogOut, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Attendance, AttendanceStatus } from '@/types';

interface Props {
  staffId: string;
  staffName: string;
  staffRole: string;
  date: string;
  attendance: Attendance | null;
  onUpdate: (att: Attendance) => void;
}

const statusOptions: { value: AttendanceStatus; label: string; color: string }[] = [
  { value: 'PRESENT',    label: 'Present',    color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'ABSENT',     label: 'Absent',     color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'HALF_DAY',   label: 'Half Day',   color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { value: 'PAID_LEAVE', label: 'Paid Leave', color: 'bg-blue-100 text-blue-700 border-blue-200' },
];

export default function AttendanceRow({ staffId, staffName, staffRole, date, attendance, onUpdate }: Props) {
  const [loading, setLoading] = useState(false);

  const upsert = async (payload: Partial<Attendance> & { status?: AttendanceStatus }) => {
    setLoading(true);
    try {
      const body = {
        staffId,
        date,
        status: payload.status ?? attendance?.status ?? 'PRESENT',
        punchIn: payload.punchIn !== undefined ? payload.punchIn : attendance?.punchIn,
        punchOut: payload.punchOut !== undefined ? payload.punchOut : attendance?.punchOut,
        overtimeHours: attendance?.overtimeHours ?? 0,
        lessHours: attendance?.lessHours ?? 0,
      };
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      const updated: Attendance = await res.json();
      onUpdate(updated);
    } catch {
      toast.error('Failed to update attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (status: AttendanceStatus) => upsert({ status });

  const handlePunchIn = () => upsert({ punchIn: new Date().toISOString() });

  const handlePunchOut = () => upsert({ punchOut: new Date().toISOString() });

  const currentStatus = attendance?.status ?? null;
  const statusConfig = statusOptions.find((s) => s.value === currentStatus);

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border ${loading ? 'opacity-60' : ''} ${currentStatus === 'ABSENT' ? 'bg-red-50 border-red-200' : currentStatus === 'PRESENT' ? 'bg-green-50 border-green-200' : currentStatus === 'HALF_DAY' ? 'bg-yellow-50 border-yellow-200' : currentStatus === 'PAID_LEAVE' ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'}`}>

      {/* Staff info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{staffName}</p>
        <p className="text-xs text-gray-500">{staffRole}</p>
      </div>

      {/* Status buttons */}
      <div className="flex flex-wrap gap-1.5">
        {statusOptions.map(({ value, label, color }) => (
          <button
            key={value}
            onClick={() => handleStatusChange(value)}
            disabled={loading}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
              currentStatus === value ? color : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Punch In/Out */}
      <div className="flex items-center gap-2">
        <button
          onClick={handlePunchIn}
          disabled={loading || !attendance || !!attendance.punchIn}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <LogIn className="w-3.5 h-3.5" />
          {attendance?.punchIn ? format(new Date(attendance.punchIn), 'HH:mm') : 'In'}
        </button>

        <button
          onClick={handlePunchOut}
          disabled={loading || !attendance?.punchIn || !!attendance?.punchOut}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white text-xs rounded-lg hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          {attendance?.punchOut ? format(new Date(attendance.punchOut), 'HH:mm') : 'Out'}
        </button>

        {attendance?.punchIn && attendance.punchOut && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {(() => {
              const mins = Math.round((new Date(attendance.punchOut).getTime() - new Date(attendance.punchIn).getTime()) / 60000);
              return `${Math.floor(mins / 60)}h ${mins % 60}m`;
            })()}
          </div>
        )}
      </div>

      {statusConfig && (
        <span className={`hidden sm:inline text-xs px-2.5 py-1 rounded-full border font-medium ${statusConfig.color}`}>
          {statusConfig.label}
        </span>
      )}
    </div>
  );
}
