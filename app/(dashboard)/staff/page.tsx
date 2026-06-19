'use client';

import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, Plus, X, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStaffStore } from '@/store/staffStore';
import StaffCard from '@/components/StaffCard';
import { CardSkeleton } from '@/components/LoadingSkeleton';
import { StaffSchema, type StaffInput } from '@/lib/validations';
import type { Staff } from '@/types';

export default function StaffPage() {
  const { staffList, isLoading, searchQuery, setStaffList, setLoading, setSearchQuery, addStaff } = useStaffStore();
  const [showAdd, setShowAdd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<StaffInput>({ resolver: zodResolver(StaffSchema) });

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/staff');
    const data: Staff[] = await res.json();
    setStaffList(data);
    setLoading(false);
  }, [setLoading, setStaffList]);

  useEffect(() => { fetchStaff(); }, [fetchStaff]);

  const onAdd = async (data: StaffInput) => {
    const res = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) { toast.error('Failed to add staff'); return; }
    const created: Staff = await res.json();
    addStaff(created);
    toast.success('Staff member added');
    reset();
    setShowAdd(false);
  };

  const filtered = staffList.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.phone.includes(searchQuery) ||
    s.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pt-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500 text-sm">{staffList.length} total members</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1E6FDB] text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, phone or role…"
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-gray-400">
          <Users className="w-14 h-14 opacity-20 mb-3" />
          <p className="text-base font-medium">No staff found</p>
          {searchQuery ? (
            <p className="text-sm mt-1">Try a different search term</p>
          ) : (
            <button onClick={() => setShowAdd(true)} className="mt-4 text-sm text-[#1E6FDB] hover:underline">
              Add your first staff member →
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => <StaffCard key={s.id} staff={s} />)}
        </div>
      )}

      {/* Add Staff Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Add Staff Member</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onAdd)} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Full Name *</label>
                <input {...register('name')} maxLength={100} placeholder="John Doe" className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Phone *</label>
                <input {...register('phone')} maxLength={15} placeholder="+91 9876543210" className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Role *</label>
                  <select {...register('role')} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
                    <option value="MONTHLY">Monthly</option>
                    <option value="HOURLY">Hourly</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Base Salary *</label>
                  <input {...register('baseSalary', { valueAsNumber: true })} type="number" min={0} max={10000000} placeholder="25000" className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                  {errors.baseSalary && <p className="text-red-500 text-xs mt-1">{errors.baseSalary.message}</p>}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Joining Date *</label>
                <input {...register('joiningDate')} type="date" className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                {errors.joiningDate && <p className="text-red-500 text-xs mt-1">{errors.joiningDate.message}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowAdd(false); reset(); }} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50 transition">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 bg-[#1E6FDB] text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2 transition">
                  <Plus className="w-4 h-4" /> Add Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
