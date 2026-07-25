import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  MapPin,
  Building,
  CreditCard,
  FileText,
  Laptop,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  ArrowLeft,
  Download,
  Printer,
  Loader2,
  Banknote,
  Award,
  Star,
  Users,
  CalendarDays
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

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
    status: string;
  };
  department: string;
  designation: string;
  grade: string;
  joiningDate: string;
  confirmationDate: string;
  probationEndDate: string;
  employmentType: string;
  reportingManager: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar: string;
  };
  branch: string;
  costCenter: string;
  salary: {
    basic: number;
    hra: number;
    da: number;
    specialAllowance: number;
    pf: number;
    esi: number;
    tds: number;
    grossSalary: number;
    netSalary: number;
    ctc: number;
  };
  bankDetails: {
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
  };
  documents: {
    type: string;
    url: string;
    uploadedAt: string;
    verified: boolean;
  }[];
  assets: {
    assetType: string;
    assetId: string;
    assignedAt: string;
    returnedAt: string;
  }[];
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
    maternity: number;
    paternity: number;
    compensatory: number;
  };
  status: string;
  exitDate: string;
  exitReason: string;
}

const EmployeeProfile: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/hr/employees/${id}`);
      setEmployee(res.data.data);
      setEditForm(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch employee details');
      navigate('/hr/employees');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/hr/employees/${id}`, editForm);
      toast.success('Employee updated successfully');
      setShowEditModal(false);
      fetchEmployee();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update employee');
    } finally {
      setSaving(false);
    }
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  if (loading) return <Loader size={48} />;
  if (!employee) return (
    <div className="text-center py-12 text-gray-500">
      <User size={48} className="mx-auto mb-4 opacity-30" />
      <p>Employee not found</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/hr/employees')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Employee Profile</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {employee.employeeId} • {employee.designation} • {employee.department}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            <Edit size={16} /> Edit Profile
          </button>
          <button
            onClick={() => window.print()}
            className="btn-secondary inline-flex items-center gap-2 text-sm"
          >
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 text-3xl font-bold overflow-hidden">
              {employee.userId?.avatar ? (
                <img src={employee.userId.avatar} className="w-full h-full object-cover" />
              ) : (
                `${employee.userId?.firstName?.[0]}${employee.userId?.lastName?.[0]}`
              )}
            </div>
            <Badge
              variant={getStatusBadgeVariant(employee.status)}
              className="absolute -bottom-1 -right-1"
            >
              {employee.status.replace('_', ' ')}
            </Badge>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">
              {employee.userId?.firstName} {employee.userId?.lastName}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
              <span className="flex items-center gap-1">
                <Briefcase size={14} /> {employee.designation}
              </span>
              <span className="flex items-center gap-1">
                <Building size={14} /> {employee.department}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={14} /> Joined {new Date(employee.joiningDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
              <span className="flex items-center gap-1 text-gray-500">
                <Mail size={14} /> {employee.userId?.email}
              </span>
              {employee.userId?.phone && (
                <span className="flex items-center gap-1 text-gray-500">
                  <Phone size={14} /> {employee.userId?.phone}
                </span>
              )}
              {employee.reportingManager && (
                <span className="flex items-center gap-1 text-gray-500">
                  <Users size={14} /> Reports to: {employee.reportingManager.firstName} {employee.reportingManager.lastName}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Employee ID</div>
            <div className="font-mono text-lg font-semibold">{employee.employeeId}</div>
            <div className="text-sm text-gray-500 mt-1">{getEmploymentTypeLabel(employee.employmentType)}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-gray-200 dark:border-gray-800">
        {[
          { id: 'personal', label: 'Personal Info', icon: User },
          { id: 'employment', label: 'Employment', icon: Briefcase },
          { id: 'salary', label: 'Salary & Bank', icon: Banknote },
          { id: 'documents', label: 'Documents', icon: FileText },
          { id: 'assets', label: 'Assets', icon: Laptop },
          { id: 'leave', label: 'Leave Balance', icon: CalendarDays },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon size={16} /> {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="card p-6">
        {/* Personal Info */}
        {activeTab === 'personal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-4">Personal Details</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-500">Full Name</dt>
                  <dd className="font-medium">{employee.userId?.firstName} {employee.userId?.lastName}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Email</dt>
                  <dd>{employee.userId?.email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Phone</dt>
                  <dd>{employee.userId?.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Role</dt>
                  <dd><Badge variant="primary">{employee.userId?.role}</Badge></dd>
                </div>
              </dl>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Employment Details</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-500">Employee ID</dt>
                  <dd className="font-mono">{employee.employeeId}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Department</dt>
                  <dd>{employee.department}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Designation</dt>
                  <dd>{employee.designation}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Grade</dt>
                  <dd>{employee.grade || '—'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Employment Type</dt>
                  <dd>{getEmploymentTypeLabel(employee.employmentType)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Joining Date</dt>
                  <dd>{new Date(employee.joiningDate).toLocaleDateString()}</dd>
                </div>
                {employee.confirmationDate && (
                  <div>
                    <dt className="text-sm text-gray-500">Confirmation Date</dt>
                    <dd>{new Date(employee.confirmationDate).toLocaleDateString()}</dd>
                  </div>
                )}
                {employee.reportingManager && (
                  <div>
                    <dt className="text-sm text-gray-500">Reporting Manager</dt>
                    <dd>{employee.reportingManager.firstName} {employee.reportingManager.lastName}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        )}

        {/* Salary & Bank */}
        {activeTab === 'salary' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-4">Salary Structure</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">Basic</span>
                  <span className="font-medium">{formatCurrency(employee.salary?.basic || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">HRA</span>
                  <span className="font-medium">{formatCurrency(employee.salary?.hra || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">DA</span>
                  <span className="font-medium">{formatCurrency(employee.salary?.da || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">Special Allowance</span>
                  <span className="font-medium">{formatCurrency(employee.salary?.specialAllowance || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500 font-semibold">Gross Salary</span>
                  <span className="font-semibold text-primary-600">{formatCurrency(employee.salary?.grossSalary || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">PF</span>
                  <span className="text-red-500">-{formatCurrency(employee.salary?.pf || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">ESI</span>
                  <span className="text-red-500">-{formatCurrency(employee.salary?.esi || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500">TDS</span>
                  <span className="text-red-500">-{formatCurrency(employee.salary?.tds || 0)}</span>
                </div>
                <div className="flex justify-between py-2 text-lg font-bold">
                  <span>Net Salary</span>
                  <span className="text-green-600">{formatCurrency(employee.salary?.netSalary || 0)}</span>
                </div>
                <div className="flex justify-between py-2 text-sm text-gray-500">
                  <span>CTC</span>
                  <span>{formatCurrency(employee.salary?.ctc || 0)}</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Bank Details</h3>
              {employee.bankDetails?.accountNumber ? (
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm text-gray-500">Account Name</dt>
                    <dd className="font-medium">{employee.bankDetails.accountName || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Account Number</dt>
                    <dd className="font-mono">{employee.bankDetails.accountNumber || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">IFSC Code</dt>
                    <dd className="font-mono">{employee.bankDetails.ifscCode || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Bank Name</dt>
                    <dd>{employee.bankDetails.bankName || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Branch</dt>
                    <dd>{employee.bankDetails.branchName || '—'}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-gray-400 text-sm">No bank details available</p>
              )}
            </div>
          </div>
        )}

        {/* Leave Balance */}
        {activeTab === 'leave' && (
          <div>
            <h3 className="font-semibold mb-4">Leave Balance</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {Object.entries(employee.leaveBalance || {}).map(([key, value]) => (
                <div key={key} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">{value}</div>
                  <div className="text-xs text-gray-500 mt-1 capitalize">{key.replace('_', ' ')}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assets */}
        {activeTab === 'assets' && (
          <div>
            <h3 className="font-semibold mb-4">Assigned Assets</h3>
            {employee.assets && employee.assets.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                      <th className="px-3 py-2">Asset Type</th>
                      <th className="px-3 py-2">Asset ID</th>
                      <th className="px-3 py-2">Assigned Date</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employee.assets.map((asset, index) => (
                      <tr key={index} className="border-b border-gray-50 dark:border-gray-800/50">
                        <td className="px-3 py-2 capitalize">{asset.assetType}</td>
                        <td className="px-3 py-2 font-mono text-xs">{asset.assetId || '—'}</td>
                        <td className="px-3 py-2">{new Date(asset.assignedAt).toLocaleDateString()}</td>
                        <td className="px-3 py-2">
                          {asset.returnedAt ? (
                            <Badge variant="default">Returned</Badge>
                          ) : (
                            <Badge variant="success">Active</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No assets assigned</p>
            )}
          </div>
        )}

        {/* Documents */}
        {activeTab === 'documents' && (
          <div>
            <h3 className="font-semibold mb-4">Documents</h3>
            {employee.documents && employee.documents.length > 0 ? (
              <div className="space-y-3">
                {employee.documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-gray-400" />
                      <div>
                        <p className="font-medium capitalize">{doc.type.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {doc.verified ? (
                        <Badge variant="success">✅ Verified</Badge>
                      ) : (
                        <Badge variant="default">⏳ Pending</Badge>
                      )}
                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 text-sm hover:underline"
                        >
                          View
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No documents uploaded</p>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Employee"
        size="lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Department</label>
              <select
                value={editForm.department || ''}
                onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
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
              <input
                value={editForm.designation || ''}
                onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Employment Type</label>
              <select
                value={editForm.employmentType || 'full_time'}
                onChange={(e) => setEditForm({ ...editForm, employmentType: e.target.value })}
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
              <label className="label-field">Status</label>
              <select
                value={editForm.status || 'active'}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="input-field"
              >
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="on_notice">On Notice</option>
                <option value="resigned">Resigned</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EmployeeProfile;