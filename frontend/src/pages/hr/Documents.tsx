import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FileText, Upload, CheckCircle, XCircle, Trash2, Download, Filter } from 'lucide-react';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import { Employee, EmployeeDocument } from '../../types/hr';
import {
  getEmployees, getDocuments, uploadDocument, verifyDocument, unverifyDocument, deleteDocument,
} from '../../api/hr';

const docTypes = [
  { value: 'id_proof', label: 'ID Proof' },
  { value: 'address_proof', label: 'Address Proof' },
  { value: 'resume', label: 'Resume' },
  { value: 'offer_letter', label: 'Offer Letter' },
  { value: 'contract', label: 'Contract' },
  { value: 'education_certificate', label: 'Education Certificate' },
  { value: 'experience_letter', label: 'Experience Letter' },
  { value: 'pan_card', label: 'PAN Card' },
  { value: 'bank_proof', label: 'Bank Proof' },
  { value: 'other', label: 'Other' },
];

const API_ORIGIN = (import.meta as any).env?.VITE_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';

const Documents: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [filterEmployee, setFilterEmployee] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterVerified, setFilterVerified] = useState('');

  const [form, setForm] = useState({ employeeId: '', type: 'other', name: '' });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    getEmployees({ limit: 200 }).then((res) => setEmployees(res.data)).catch(() => {});
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { limit: 50 };
      if (filterEmployee) params.employeeId = filterEmployee;
      if (filterType) params.type = filterType;
      if (filterVerified) params.verified = filterVerified;
      const res = await getDocuments(params);
      setDocuments(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load documents');
    }
    setLoading(false);
  };

  useEffect(() => { fetchDocuments(); }, [filterEmployee, filterType, filterVerified]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId) return toast.error('Select an employee');
    if (!file) return toast.error('Choose a file to upload');
    setUploading(true);
    try {
      await uploadDocument({ ...form, name: form.name || file.name, file });
      toast.success('Document uploaded successfully');
      setForm({ employeeId: form.employeeId, type: 'other', name: '' });
      setFile(null);
      const fileInput = document.getElementById('doc-file-input') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
      fetchDocuments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
  };

  const handleToggleVerify = async (doc: EmployeeDocument) => {
    try {
      if (doc.verified) {
        await unverifyDocument(doc._id);
        toast.success('Marked as unverified');
      } else {
        await verifyDocument(doc._id);
        toast.success('Document verified');
      }
      fetchDocuments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this document permanently?')) return;
    try {
      await deleteDocument(id);
      toast.success('Document deleted');
      fetchDocuments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns: Column<EmployeeDocument>[] = [
    {
      header: 'Employee',
      accessor: (d) => d.employeeId?.userId ? `${d.employeeId.userId.firstName} ${d.employeeId.userId.lastName}` : '—',
    },
    { header: 'Document', accessor: (d) => (
      <div className="flex items-center gap-2">
        <FileText size={16} className="text-gray-400" />
        <span>{d.name}</span>
      </div>
    ) },
    { header: 'Type', accessor: (d) => docTypes.find((t) => t.value === d.type)?.label || d.type },
    { header: 'Uploaded', accessor: (d) => new Date(d.createdAt).toLocaleDateString() },
    { header: 'Status', accessor: (d) => <Badge variant={d.verified ? 'success' : 'warning'}>{d.verified ? 'Verified' : 'Pending'}</Badge> },
    {
      header: 'Actions',
      accessor: (d) => (
        <div className="flex items-center gap-3">
          <a href={`${API_ORIGIN}${d.fileUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-700" title="Download">
            <Download size={16} />
          </a>
          <button onClick={() => handleToggleVerify(d)} className={d.verified ? 'text-gray-400 hover:text-gray-600' : 'text-green-600 hover:text-green-700'} title={d.verified ? 'Mark unverified' : 'Verify'}>
            {d.verified ? <XCircle size={16} /> : <CheckCircle size={16} />}
          </button>
          <button onClick={() => handleDelete(d._id)} className="text-red-600 hover:text-red-700" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Employee Documents</h1>

      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Upload size={18} /> Upload New Document</h3>
        <form onSubmit={handleUpload} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="label-field">Employee</label>
            <select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="input-field">
              <option value="">Select employee...</option>
              {employees.filter((e) => e.userId).map((e) => (
                <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName} ({e.employeeId})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Document Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
              {docTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label-field">Document Name (optional)</label>
            <input type="text" placeholder="e.g. Aadhaar Card" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">File</label>
            <input id="doc-file-input" type="file" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="input-field p-1.5" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" />
          </div>
          <div className="lg:col-span-4">
            <button type="submit" disabled={uploading} className="btn-primary px-4 py-2 disabled:opacity-60">
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Filter size={16} className="text-gray-400" />
          <select value={filterEmployee} onChange={(e) => setFilterEmployee(e.target.value)} className="input-field text-sm py-1.5 w-auto">
            <option value="">All employees</option>
            {employees.filter((e) => e.userId).map((e) => (
              <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName}</option>
            ))}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field text-sm py-1.5 w-auto">
            <option value="">All types</option>
            {docTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select value={filterVerified} onChange={(e) => setFilterVerified(e.target.value)} className="input-field text-sm py-1.5 w-auto">
            <option value="">All statuses</option>
            <option value="true">Verified</option>
            <option value="false">Pending</option>
          </select>
        </div>
        <DataTable columns={columns} data={documents} loading={loading} emptyMessage="No documents uploaded yet." />
      </div>
    </div>
  );
};

export default Documents;