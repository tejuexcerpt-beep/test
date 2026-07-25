import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Eye, Loader2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

interface Employee {
  _id: string;
  employeeId: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    avatar: string;
    role: string;
  };
  department: string;
  designation: string;
  employmentType: string;
  joiningDate: string;
  status: string;
}

const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [form, setForm] = useState({
    userId: '',
    department: 'Engineering',
    designation: 'Engineer',
    employmentType: 'full_time',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: {
      basic: 0,
      hra: 0,
      da: 0,
      specialAllowance: 0,
    },
    bankDetails: {
      accountName: '',
      accountNumber: '',
      ifscCode: '',
      bankName: '',
    },
  });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (searchTerm) params.search = searchTerm;
      if (departmentFilter) params.department = departmentFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/hr/employees', { params });
      setEmployees(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err: any) {
      console.error('Error fetching employees:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch employees');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get('/users', { params: { limit: 100 } });
      // Get existing employee user IDs
      const employeeUserIds = employees.map(e => e.userId?._id).filter(Boolean);
      // Filter users who are not already employees
      const availableUsers = res.data.data.filter((u: any) => !employeeUserIds.includes(u._id));
      setUsers(availableUsers);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      toast.error('Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, searchTerm, departmentFilter, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.userId) {
      toast.error('Please select a user');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/hr/employees', form);
      toast.success('Employee created successfully');
      setShowCreateModal(false);
      setForm({
        userId: '',
        department: 'Engineering',
        designation: 'Engineer',
        employmentType: 'full_time',
        joiningDate: new Date().toISOString().split('T')[0],
        salary: { basic: 0, hra: 0, da: 0, specialAllowance: 0 },
        bankDetails: { accountName: '', accountNumber: '', ifscCode: '', bankName: '' },
      });
      fetchEmployees();
    } catch (err: any) {
      console.error('Error creating employee:', err);
      toast.error(err.response?.data?.message || 'Failed to create employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEmployee) return;
    setSubmitting(true);
    try {
      await api.delete(`/hr/employees/${selectedEmployee._id}`);
      toast.success('Employee terminated successfully');
      setShowDeleteConfirm(false);
      setSelectedEmployee(null);
      fetchEmployees();
    } catch (err: any) {
      console.error('Error terminating employee:', err);
      toast.error(err.response?.data?.message || 'Failed to terminate employee');
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setShowCreateModal(true);
    fetchUsers();
  };

  const getStatusBadgeVariant = (status: string): any => {
    const map: Record<string, any> = {
      'active': 'success',
      'on_leave': 'warning',
      'on_notice': 'danger',
      'resigned': 'default',
      'terminated': 'danger',
    };
    return map[status] || 'default';
  };

  const getEmploymentTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      'full_time': 'Full Time',
      'part_time': 'Part Time',
      'contract': 'Contract',
      'intern': 'Intern',
      'consultant': 'Consultant',
    };
    return map[type] || type;
  };

  const columns: Column<Employee>[] = [
    {
      header: 'Employee',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
            {row.userId?.firstName?.[0]}{row.userId?.lastName?.[0]}
          </div>
          <div>
            <p className="font-medium text-sm">{row.userId?.firstName} {row.userId?.lastName}</p>
            <p className="text-xs text-gray-500">{row.employeeId}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: (row) => row.userId?.email || '—',
    },
    {
      header: 'Department',
      accessor: (row) => row.department || '—',
    },
    {
      header: 'Designation',
      accessor: (row) => row.designation || '—',
    },
    {
      header: 'Type',
      accessor: (row) => getEmploymentTypeLabel(row.employmentType),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>
          {row.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      header: 'Joined',
      accessor: (row) => new Date(row.joiningDate).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <Link
            to={`/hr/employees/${row._id}`}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            title="View Profile"
          >
            <Eye size={15} />
          </Link>
          <button
            onClick={() => { setSelectedEmployee(row); setShowDeleteConfirm(true); }}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-500"
            title="Terminate"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">Employee Management</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Manage all employees across the organization</p>
          </div>
          <div className="h-10 w-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>
        <div className="card p-4">
          <div className="flex flex-wrap gap-3">
            <div className="h-10 flex-1 min-w-[200px] bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
            <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
            <div className="h-10 w-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          </div>
        </div>
        <Loader size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Employee Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage all employees across the organization
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Add Employee
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Human Resources">Human Resources</option>
            <option value="Finance">Finance</option>
            <option value="Marketing">Marketing</option>
            <option value="Sales">Sales</option>
            <option value="Operations">Operations</option>
            <option value="IT">IT</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[120px]"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="on_leave">On Leave</option>
            <option value="on_notice">On Notice</option>
            <option value="resigned">Resigned</option>
            <option value="terminated">Terminated</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* Employee Table */}
      <DataTable
        columns={columns}
        data={employees}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage={
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
              <Users size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No employees found</p>
            <p className="text-xs text-gray-400 mt-1">Add your first employee by clicking the "Add Employee" button</p>
          </div>
        }
      />

      {/* Create Employee Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Employee"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label-field">Select User *</label>
            <select
              required
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="input-field"
            >
              <option value="">Select a user...</option>
              {loadingUsers ? (
                <option disabled>Loading users...</option>
              ) : users.length === 0 ? (
                <option disabled>No available users</option>
              ) : (
                users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.firstName} {u.lastName} ({u.email})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                <option value="Engineering">Engineering</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
                <option value="IT">IT</option>
              </select>
            </div>
            <div>
              <label className="label-field">Designation</label>
              <select
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="input-field"
              >
                <option value="Engineer">Engineer</option>
                <option value="Senior Engineer">Senior Engineer</option>
                <option value="Team Lead">Team Lead</option>
                <option value="Manager">Manager</option>
                <option value="Director">Director</option>
                <option value="Associate">Associate</option>
                <option value="Analyst">Analyst</option>
                <option value="Specialist">Specialist</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Employment Type</label>
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                className="input-field"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="intern">Intern</option>
                <option value="consultant">Consultant</option>
              </select>
            </div>
            <div>
              <label className="label-field">Joining Date</label>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Salary Details (Optional)</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field text-xs">Basic</label>
                <input
                  type="number"
                  value={form.salary.basic}
                  onChange={(e) => setForm({ ...form, salary: { ...form.salary, basic: Number(e.target.value) } })}
                  className="input-field text-sm py-1"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="label-field text-xs">HRA</label>
                <input
                  type="number"
                  value={form.salary.hra}
                  onChange={(e) => setForm({ ...form, salary: { ...form.salary, hra: Number(e.target.value) } })}
                  className="input-field text-sm py-1"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="label-field text-xs">DA</label>
                <input
                  type="number"
                  value={form.salary.da}
                  onChange={(e) => setForm({ ...form, salary: { ...form.salary, da: Number(e.target.value) } })}
                  className="input-field text-sm py-1"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="label-field text-xs">Special Allowance</label>
                <input
                  type="number"
                  value={form.salary.specialAllowance}
                  onChange={(e) => setForm({ ...form, salary: { ...form.salary, specialAllowance: Number(e.target.value) } })}
                  className="input-field text-sm py-1"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Bank Details (Optional)</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field text-xs">Account Name</label>
                <input
                  value={form.bankDetails.accountName}
                  onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountName: e.target.value } })}
                  className="input-field text-sm py-1"
                  placeholder="Account holder name"
                />
              </div>
              <div>
                <label className="label-field text-xs">Account Number</label>
                <input
                  value={form.bankDetails.accountNumber}
                  onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountNumber: e.target.value } })}
                  className="input-field text-sm py-1"
                  placeholder="Account number"
                />
              </div>
              <div>
                <label className="label-field text-xs">IFSC Code</label>
                <input
                  value={form.bankDetails.ifscCode}
                  onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, ifscCode: e.target.value } })}
                  className="input-field text-sm py-1"
                  placeholder="IFSC code"
                />
              </div>
              <div>
                <label className="label-field text-xs">Bank Name</label>
                <input
                  value={form.bankDetails.bankName}
                  onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, bankName: e.target.value } })}
                  className="input-field text-sm py-1"
                  placeholder="Bank name"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !form.userId || users.length === 0}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Creating...
              </>
            ) : (
              'Create Employee'
            )}
          </button>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setSelectedEmployee(null); }}
        title="Terminate Employee"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600">
              <Trash2 size={20} />
            </div>
            <div>
              <p className="font-medium text-red-700 dark:text-red-400">Confirm Termination</p>
              <p className="text-sm text-red-600 dark:text-red-300">
                Are you sure you want to terminate <strong>{selectedEmployee?.userId?.firstName} {selectedEmployee?.userId?.lastName}</strong>?
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            This action will mark the employee as terminated. They will lose access to the system.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => { setShowDeleteConfirm(false); setSelectedEmployee(null); }}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={submitting}
              className="flex-1 btn-danger flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Terminating...
                </>
              ) : (
                'Terminate'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default EmployeeManagement;