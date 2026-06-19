'use client';

import { create } from 'zustand';
import { format } from 'date-fns';
import type { Attendance } from '@/types';

interface AttendanceState {
  attendances: Attendance[];
  selectedDate: string;
  isLoading: boolean;
  setAttendances: (attendances: Attendance[]) => void;
  setSelectedDate: (date: string) => void;
  setLoading: (loading: boolean) => void;
  upsertAttendance: (attendance: Attendance) => void;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  attendances: [],
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  isLoading: false,
  setAttendances: (attendances) => set({ attendances }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setLoading: (isLoading) => set({ isLoading }),
  upsertAttendance: (attendance) =>
    set((state) => {
      const exists = state.attendances.findIndex((a) => a.id === attendance.id);
      if (exists >= 0) {
        const updated = [...state.attendances];
        updated[exists] = attendance;
        return { attendances: updated };
      }
      return { attendances: [...state.attendances, attendance] };
    }),
}));
