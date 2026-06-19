'use client';

import { create } from 'zustand';
import type { Staff } from '@/types';

interface StaffState {
  staffList: Staff[];
  selectedStaff: Staff | null;
  isLoading: boolean;
  searchQuery: string;
  setStaffList: (staff: Staff[]) => void;
  setSelectedStaff: (staff: Staff | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  addStaff: (staff: Staff) => void;
  updateStaff: (staff: Staff) => void;
  removeStaff: (id: string) => void;
}

export const useStaffStore = create<StaffState>((set) => ({
  staffList: [],
  selectedStaff: null,
  isLoading: false,
  searchQuery: '',
  setStaffList: (staffList) => set({ staffList }),
  setSelectedStaff: (selectedStaff) => set({ selectedStaff }),
  setLoading: (isLoading) => set({ isLoading }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  addStaff: (staff) =>
    set((state) => ({ staffList: [staff, ...state.staffList] })),
  updateStaff: (staff) =>
    set((state) => ({
      staffList: state.staffList.map((s) => (s.id === staff.id ? staff : s)),
    })),
  removeStaff: (id) =>
    set((state) => ({ staffList: state.staffList.filter((s) => s.id !== id) })),
}));
