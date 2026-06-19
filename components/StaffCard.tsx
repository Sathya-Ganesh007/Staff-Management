'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Phone, Calendar, Edit2, Trash2, X, Check, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { StaffSchema, type StaffInput } from '@/lib/validations';
import { useStaffStore } from '@/store/staffStore';
import type { Staff } from '@/types';

interface Props {
  staff: Staff;
}

export default function StaffCard({ staff }: Props) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { updateStaff, removeStaff } = useStaffStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<StaffInput>({
    resolver: zodResolver(StaffSchema),
    defaultValues: {
      name: staff.name,
      phone: staff.phone,
      role: staff.role,
      baseSalary: staff.baseSalary,
      joiningDate: staff.joiningDate.split('T')[0],
    },
  });

  const onEdit = async (data: StaffInput) => {
    const res = await fetch(`/api/staff/${staff.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) { toast.error('Failed to update staff'); return; }
    const updated: Staff = await res.json();
    updateStaff(updated);
    toast.success('Staff updated');
    setEditing(false);
  };

  const onDelete = async () => {
    setDeleting(true);
    const res = await fetch(`/api/staff/${staff.id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Failed to delete staff'); setDeleting(false); return; }
    removeStaff(staff.id);
    toast.success('Staff removed');
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition group">
        <div className="flex items-start justify-between mb-3">
          <div>
            <Link href={`/staff/${staff.id}`} className="font-semibold text-gray-900 hover:text-[#1E6FDB] transition text-base">
              {staff.name}
            </Link>
            <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${staff.role === 'MONTHLY' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
              {staff.role}
            </span>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
            <button onClick={() => { setEditing(true); reset({ name: staff.name, phone: staff.phone, role: staff.role, baseSalary: staff.baseSalary, joiningDate: staff.joiningDate.split('T')[0] }); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-[#1E6FDB] transition">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={onDelete} disabled={deleting} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-1.5 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5" />
            {staff.phone}
          </div>
          <div className="flex items-center gap-2">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>
              {staff.baseSalary.toLocaleString('en-IN')}
              <span className="text-xs ml-1 text-gray-400">/{staff.role === 'HOURLY' ? 'hr' : 'mo'}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" />
            {format(new Date(staff.joiningDate), 'dd MMM yyyy')}
          </div>
        </div>

        <Link href={`/staff/${staff.id}`} className="mt-4 block text-center text-xs text-[#1E6FDB] font-medium py-2 rounded-lg border border-blue-200 hover:bg-blue-50 transition">
          View Details →
        </Link>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Edit Staff</h2>
              <button onClick={() => setEditing(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onEdit)} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Name</label>
                <input {...register('name')} maxLength={100} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Phone</label>
                <input {...register('phone')} maxLength={15} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Role</label>
                  <select {...register('role')} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]">
                    <option value="MONTHLY">Monthly</option>
                    <option value="HOURLY">Hourly</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Base Salary</label>
                  <input {...register('baseSalary', { valueAsNumber: true })} type="number" min={0} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
                  {errors.baseSalary && <p className="text-red-500 text-xs mt-1">{errors.baseSalary.message}</p>}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Joining Date</label>
                <input {...register('joiningDate')} type="date" className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E6FDB]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditing(false)} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 bg-[#1E6FDB] text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
