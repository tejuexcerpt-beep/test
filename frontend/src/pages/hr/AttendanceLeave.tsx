import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Calendar, Clock, Users, CheckCircle, XCircle,
  CalendarCheck, CalendarDays, PlusCircle, LogIn, LogOut,
} from 'lucide-react';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import { Employee, AttendanceRecord, LeaveRequest } from '../../types/hr';
import {
  getEmployees, getAttendance, getAttendanceSummary, checkIn, checkOut,
  getLeaves, applyLeave, approveLeave, rejectLeave,
} from '../../api/hr';

const statusBadgeVariant = (status: string) => {
  if (['present', 'work_from_home', 'approved'].includes(status)) return 'success';
  if (['absent', 'rejected'].includes(status)) return 'danger';
  if (['late', 'half_day', 'pending'].includes(status)) return 'warning';
  return 'default';
};

const AttendanceLeave: React.FC = () => {
  const [tab, setTab] = useState<'attendance' | 'leave'>('attendance');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [attLoading, setAttLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);

  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [leaveLoading, setLeaveLoading] = useState(true);
  const [form, setForm] = useState({ leaveType: 'casual', startDate: '', endDate: '', reason: '' });

  useEffect(() => {
    getEmployees({ limit: 200 }).then((res) => setEmployees(res.data)).catch(() => {});
  }, []);

  const fetchAttendance = async () => {
    setAttLoading(true);
    try {
      const [list, sum] = await Promise.all([getAttendance({ limit: 20 }), getAttendanceSummary()]);
      setAttendance(list.data);
      setSummary(sum);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load attendance');
    }
    setAttLoading(false);
  };

  const fetchLeaves = async () => {
    setLeaveLoading(true);
    try {
      const res = await getLeaves({ limit: 20 });
      setLeaves(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load leave requests');
    }
    setLeaveLoading(false);
  };

  useEffect(() => { fetchAttendance(); fetchLeaves(); }, []);

  const handleCheckIn = async () => {
    if (!selectedEmployee) return toast.error('Select an employee first');
    try {
      await checkIn(selectedEmployee);
      toast.success('Checked in successfully');
      fetchAttendance();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    if (!selectedEmployee) return toast.error('Select an employee first');
    try {
      await checkOut(selectedEmployee);
      toast.success('Checked out successfully');
      fetchAttendance();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return toast.error('Select an employee first');
    try {
      await applyLeave({ employeeId: selectedEmployee, ...form });
      toast.success('Leave request submitted successfully!');
      setForm({ leaveType: 'casual', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await approveLeave(id);
      toast.success('Leave approved');
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve leave');
    }
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt('Reason for rejection?') || 'Not specified';
    try {
      await rejectLeave(id, reason);
      toast.success('Leave rejected');
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject leave');
    }
  };

  const attendanceColumns: Column<AttendanceRecord>[] = [
    { header: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
    { header: 'Employee', accessor: (r) => r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '—' },
    { header: 'Check In', accessor: (r) => r.checkIn ? new Date(r.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--' },
    { header: 'Check Out', accessor: (r) => r.checkOut ? new Date(r.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--' },
    { header: 'Hours', accessor: (r) => r.workingHours || '—' },
    { header: 'Status', accessor: (r) => <Badge variant={statusBadgeVariant(r.status)}>{r.status.replace('_', ' ')}</Badge> },
  ];

  const leaveColumns: Column<LeaveRequest>[] = [
    { header: 'Employee', accessor: (r) => r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '—' },
    { header: 'Type', accessor: (r) => r.leaveType.replace('_', ' ') },
    { header: 'From', accessor: (r) => new Date(r.startDate).toLocaleDateString() },
    { header: 'To', accessor: (r) => new Date(r.endDate).toLocaleDateString() },
    { header: 'Days', accessor: (r) => r.days },
    { header: 'Status', accessor: (r) => <Badge variant={statusBadgeVariant(r.status)}>{r.status}</Badge> },
    {
      header: 'Actions',
      accessor: (r) => r.status === 'pending' ? (
        <div className="flex gap-2">
          <button onClick={() => handleApprove(r._id)} className="text-green-600 text-xs font-medium hover:underline">Approve</button>
          <button onClick={() => handleReject(r._id)} className="text-red-600 text-xs font-medium hover:underline">Reject</button>
        </div>
      ) : <span className="text-xs text-gray-400">—</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Attendance & Leave Management</h1>
        <div className="flex items-center gap-2">
          <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} className="input-field text-sm py-1.5">
            <option value="">Select employee...</option>
            {employees
              .filter((e): e is typeof e & { userId: NonNullable<typeof e.userId> } => e.userId !== null)
              .map((e) => (
                <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName} ({e.employeeId})</option>
              ))}
          </select>
          <button onClick={handleCheckIn} className="btn-secondary text-sm px-3 py-1.5 inline-flex items-center gap-1"><LogIn size={14} /> Check-in</button>
          <button onClick={handleCheckOut} className="btn-secondary text-sm px-3 py-1.5 inline-flex items-center gap-1"><LogOut size={14} /> Check-out</button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
        {(['attendance', 'leave'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'}`}
          >
            {t === 'attendance' ? 'Attendance' : 'Leave Management'}
          </button>
        ))}
      </div>

      {tab === 'attendance' ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Employees', value: summary?.totalEmployees ?? '—', icon: Users, color: 'blue' },
              { label: 'Present Today', value: summary?.presentToday ?? '—', icon: CheckCircle, color: 'green' },
              { label: 'Absent Today', value: summary?.absentToday ?? '—', icon: XCircle, color: 'red' },
              { label: 'Month', value: summary ? `${summary.month}/${summary.year}` : '—', icon: Calendar, color: 'purple' },
            ].map((stat) => (
              <div key={stat.label} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`p-2 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-full`}>
                    <stat.icon size={18} className={`text-${stat.color}-600 dark:text-${stat.color}-400`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="font-semibold mb-3">Recent Attendance Records</h3>
            <DataTable columns={attendanceColumns} data={attendance} loading={attLoading} emptyMessage="No attendance records yet." />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><PlusCircle size={18} /> Apply for Leave</h3>
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="label-field">Leave Type</label>
                  <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="input-field">
                    {['casual', 'sick', 'earned', 'maternity', 'paternity', 'loss_of_pay'].map((t) => (
                      <option key={t} value={t}>{t.replace('_', ' ')} leave</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">From Date</label>
                    <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">To Date</label>
                    <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="label-field">Reason for Leave</label>
                  <textarea placeholder="Please provide detailed reason..." required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="input-field" rows={3} />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  <CalendarCheck size={18} /> Submit Leave Request
                </button>
              </form>
            </div>

            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2"><CalendarDays size={18} /> All Leave Requests</h3>
              <DataTable columns={leaveColumns} data={leaves} loading={leaveLoading} emptyMessage="No leave requests yet." />
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Users size={18} /> Selected Employee's Leave Balance</h3>
              {selectedEmployee ? (
                (() => {
                  const emp = employees.find((e) => e._id === selectedEmployee);
                  if (!emp) return <p className="text-sm text-gray-400">Employee not found.</p>;
                  const bal = emp.leaveBalance;
                  return (
                    <div className="space-y-3">
                      {Object.entries(bal || {}).map(([type, remaining]) => (
                        <div key={type}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="capitalize">{type}</span>
                            <span className="font-medium">{remaining as number}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <p className="text-sm text-gray-400">Select an employee above to view their balance.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceLeave;
