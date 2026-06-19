'use client';

import { useEffect, useState, useCallback } from 'react';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import { useAttendanceStore } from '@/store/attendanceStore';
import AttendanceRow from '@/components/AttendanceRow';
import { RowSkeleton } from '@/components/LoadingSkeleton';
import type { Attendance, Staff } from '@/types';

interface AttendanceWithStaff extends Attendance {
  staff: { id: string; name: string; role: string };
}

export default function AttendancePage() {
  const { selectedDate, setSelectedDate } = useAttendanceStore();
  const [allStaff, setAllStaff] = useState<Staff[]>([]);
  const [attendances, setAttendances] = useState<AttendanceWithStaff[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (date: string) => {
    setLoading(true);
    const [staffRes, attRes] = await Promise.all([
      fetch('/api/staff'),
      fetch(`/api/attendance?date=${date}`),
    ]);
    const staffData: Staff[] = await staffRes.json();
    const attData: AttendanceWithStaff[] = await attRes.json();
    setAllStaff(staffData);
    setAttendances(attData);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(selectedDate); }, [selectedDate, fetchData]);

  const navigate = (dir: 'prev' | 'next') => {
    const date = parseISO(selectedDate);
    setSelectedDate(format(dir === 'prev' ? subDays(date, 1) : addDays(date, 1), 'yyyy-MM-dd'));
  };

  const handleUpdate = (att: Attendance) => {
    setAttendances((prev) => {
      const idx = prev.findIndex((a) => a.staffId === att.staffId);
      if (idx >= 0) { const updated = [...prev]; updated[idx] = { ...att, staff: prev[idx].staff }; return updated; }
      const staff = allStaff.find((s) => s.id === att.staffId);
      return [...prev, { ...att, staff: { id: staff?.id ?? '', name: staff?.name ?? '', role: staff?.role ?? '' } }];
    });
  };

  const getAttForStaff = (staffId: string) => attendances.find((a) => a.staffId === staffId) ?? null;

  const summary = {
    present:   attendances.filter((a) => a.status === 'PRESENT').length,
    absent:    attendances.filter((a) => a.status === 'ABSENT').length,
    halfDay:   attendances.filter((a) => a.status === 'HALF_DAY').length,
    paidLeave: attendances.filter((a) => a.status === 'PAID_LEAVE').length,
    notMarked: allStaff.length - attendances.length,
  };

  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="pt-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
          <p className="text-gray-500 text-sm">{allStaff.length} staff members</p>
        </div>
      </div>

      {/* Date navigator */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-4">
        <button onClick={() => navigate('prev')} className="p-2 rounded-xl hover:bg-gray-100 transition">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="text-center">
          <p className="font-semibold text-gray-900 text-base">
            {format(parseISO(selectedDate), 'EEEE, d MMMM yyyy')}
          </p>
          {isToday && <span className="text-xs bg-[#1E6FDB] text-white px-2 py-0.5 rounded-full">Today</span>}
        </div>
        <button onClick={() => navigate('next')} disabled={isToday} className="p-2 rounded-xl hover:bg-gray-100 transition disabled:opacity-40">
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Present',    count: summary.present,   color: 'bg-green-50 border-green-200 text-green-700' },
          { label: 'Absent',     count: summary.absent,    color: 'bg-red-50 border-red-200 text-red-700' },
          { label: 'Half Day',   count: summary.halfDay,   color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { label: 'Paid Leave', count: summary.paidLeave, color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Not Marked', count: summary.notMarked, color: 'bg-gray-50 border-gray-200 text-gray-600' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`rounded-xl border px-4 py-3 text-center ${color}`}>
            <p className="text-2xl font-bold">{count}</p>
            <p className="text-xs font-medium mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Staff attendance list */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => <RowSkeleton key={i} />)}
        </div>
      ) : allStaff.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-gray-400">
          <ClipboardList className="w-14 h-14 opacity-20 mb-3" />
          <p className="text-base font-medium">No staff members</p>
          <p className="text-sm mt-1">Add staff first to track attendance</p>
        </div>
      ) : (
        <div className="space-y-2">
          {allStaff.map((s) => (
            <AttendanceRow
              key={s.id}
              staffId={s.id}
              staffName={s.name}
              staffRole={s.role}
              date={selectedDate}
              attendance={getAttForStaff(s.id)}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
