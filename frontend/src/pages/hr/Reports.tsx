import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Download, Filter, Users, CalendarOff, Wallet, Building2 } from 'lucide-react';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import { AttendanceRecord, LeaveRequest, PayrollRecord, ReportSummary } from '../../types/hr';
import {
  getReportSummary, getAttendanceReport, getLeaveReport, getPayrollReport, getReportDepartments,
} from '../../api/hr';

const statusBadgeVariant = (status: string) => {
  if (['present', 'work_from_home', 'approved', 'paid'].includes(status)) return 'success';
  if (['absent', 'rejected'].includes(status)) return 'danger';
  if (['late', 'half_day', 'pending', 'processed'].includes(status)) return 'warning';
  return 'default';
};

const toCSV = (rows: Record<string, any>[]) => {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))];
  return lines.join('\n');
};

const downloadCSV = (rows: Record<string, any>[], filename: string) => {
  const csv = toCSV(rows);
  if (!csv) return;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

const Reports: React.FC = () => {
  const [tab, setTab] = useState<'summary' | 'attendance' | 'leave' | 'payroll'>('summary');
  const [departments, setDepartments] = useState<string[]>([]);
  const [department, setDepartment] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReportDepartments().then(setDepartments).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {};
      if (department) params.department = department;
      if (from) params.from = from;
      if (to) params.to = to;

      if (tab === 'summary') setSummary(await getReportSummary(params));
      else if (tab === 'attendance') setAttendance(await getAttendanceReport(params));
      else if (tab === 'leave') setLeaves(await getLeaveReport(params));
      else if (tab === 'payroll') setPayroll(await getPayrollReport(params));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load report');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [tab, department, from, to]);

  const attendanceColumns: Column<AttendanceRecord>[] = [
    { header: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
    { header: 'Employee', accessor: (r) => r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '—' },
    { header: 'Department', accessor: (r: any) => r.employeeId?.department || '—' },
    { header: 'Status', accessor: (r) => <Badge variant={statusBadgeVariant(r.status)}>{r.status.replace('_', ' ')}</Badge> },
  ];

  const leaveColumns: Column<LeaveRequest>[] = [
    { header: 'Employee', accessor: (r) => r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '—' },
    { header: 'Department', accessor: (r: any) => r.employeeId?.department || '—' },
    { header: 'Type', accessor: (r) => r.leaveType.replace('_', ' ') },
    { header: 'From', accessor: (r) => new Date(r.startDate).toLocaleDateString() },
    { header: 'To', accessor: (r) => new Date(r.endDate).toLocaleDateString() },
    { header: 'Days', accessor: (r) => r.days },
    { header: 'Status', accessor: (r) => <Badge variant={statusBadgeVariant(r.status)}>{r.status}</Badge> },
  ];

  const payrollColumns: Column<PayrollRecord>[] = [
    { header: 'Employee', accessor: (r: any) => r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '—' },
    { header: 'Department', accessor: (r: any) => r.employeeId?.department || '—' },
    { header: 'Month/Year', accessor: (r: any) => `${r.month}/${r.year}` },
    { header: 'Net Salary', accessor: (r: any) => `₹${(r.netSalary || 0).toLocaleString('en-IN')}` },
    { header: 'Status', accessor: (r: any) => <Badge variant={statusBadgeVariant(r.status)}>{r.status}</Badge> },
  ];

  const handleExport = () => {
    if (tab === 'attendance') {
      downloadCSV(attendance.map((r: any) => ({
        Date: new Date(r.date).toLocaleDateString(),
        Employee: r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '',
        Department: r.employeeId?.department || '',
        Status: r.status,
      })), 'attendance_report.csv');
    } else if (tab === 'leave') {
      downloadCSV(leaves.map((r: any) => ({
        Employee: r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '',
        Department: r.employeeId?.department || '',
        Type: r.leaveType,
        From: new Date(r.startDate).toLocaleDateString(),
        To: new Date(r.endDate).toLocaleDateString(),
        Days: r.days,
        Status: r.status,
      })), 'leave_report.csv');
    } else if (tab === 'payroll') {
      downloadCSV(payroll.map((r: any) => ({
        Employee: r.employeeId?.userId ? `${r.employeeId.userId.firstName} ${r.employeeId.userId.lastName}` : '',
        Department: r.employeeId?.department || '',
        Month: r.month,
        Year: r.year,
        NetSalary: r.netSalary,
        Status: r.status,
      })), 'payroll_report.csv');
    } else {
      toast.error('Summary tab cannot be exported. Switch to a detailed report tab first.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">HR Reports</h1>
        {tab !== 'summary' && (
          <button onClick={handleExport} className="btn-secondary text-sm px-3 py-1.5 inline-flex items-center gap-1">
            <Download size={14} /> Export CSV
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
        {([
          ['summary', 'Summary'],
          ['attendance', 'Attendance'],
          ['leave', 'Leave'],
          ['payroll', 'Payroll'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Filter size={16} className="text-gray-400" />
        <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field text-sm py-1.5 w-auto">
          <option value="">All departments</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {tab !== 'payroll' && (
          <>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-field text-sm py-1.5 w-auto" />
            <span className="text-sm text-gray-400">to</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-field text-sm py-1.5 w-auto" />
          </>
        )}
      </div>

      {tab === 'summary' ? (
        loading || !summary ? (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Employees</p>
                    <p className="text-2xl font-bold">{summary.totalEmployees}</p>
                  </div>
                  <Users className="text-blue-500" size={28} />
                </div>
              </div>
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Payroll (Net)</p>
                    <p className="text-2xl font-bold">₹{summary.payrollSummary.totalNet.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-400">{summary.payrollSummary.count} payslip(s)</p>
                  </div>
                  <Wallet className="text-purple-500" size={28} />
                </div>
              </div>
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Leave Days Taken</p>
                    <p className="text-2xl font-bold">{summary.leaveBreakdown.reduce((s, l) => s + (l.totalDays || 0), 0)}</p>
                  </div>
                  <CalendarOff className="text-orange-500" size={28} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-semibold mb-4 flex items-center gap-2"><Building2 size={18} /> Employees by Department</h3>
                <div className="space-y-2">
                  {summary.departmentBreakdown.length === 0 && <p className="text-sm text-gray-400">No data available.</p>}
                  {summary.departmentBreakdown.map((d) => (
                    <div key={d.department} className="flex items-center justify-between text-sm">
                      <span>{d.department}</span>
                      <span className="font-medium">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 size={18} /> Attendance Breakdown</h3>
                <div className="space-y-2">
                  {summary.attendanceBreakdown.length === 0 && <p className="text-sm text-gray-400">No attendance records in this range.</p>}
                  {summary.attendanceBreakdown.map((a) => (
                    <div key={a._id} className="flex items-center justify-between text-sm">
                      <Badge variant={statusBadgeVariant(a._id)}>{a._id.replace('_', ' ')}</Badge>
                      <span className="font-medium">{a.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      ) : tab === 'attendance' ? (
        <DataTable columns={attendanceColumns} data={attendance} loading={loading} emptyMessage="No attendance records found." />
      ) : tab === 'leave' ? (
        <DataTable columns={leaveColumns} data={leaves} loading={loading} emptyMessage="No leave records found." />
      ) : (
        <DataTable columns={payrollColumns} data={payroll} loading={loading} emptyMessage="No payroll records found." />
      )}
    </div>
  );
};

export default Reports;