import React, { useEffect, useState } from 'react';
import { Plus, Award, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';

interface Certificate { _id: string; certificateId: string; studentName: string; courseName: string; issuedAt: string; isRevoked: boolean; }

const CertificateTemplates: React.FC = () => {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/certificates').then(res => { setCerts(res.data.data); setLoading(false); }); }, []);

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this certificate?')) return;
    try { await api.put(`/certificates/${id}/revoke`); toast.success('Certificate revoked'); 
      setCerts(certs.map(c => c._id === id ? { ...c, isRevoked: true } : c));
    } catch { toast.error('Failed'); }
  };

  const columns: Column<Certificate>[] = [
    { header: 'Certificate ID', accessor: (r) => <span className="font-mono text-xs">{r.certificateId}</span> },
    { header: 'Student', accessor: (r) => r.studentName },
    { header: 'Course', accessor: (r) => r.courseName },
    { header: 'Issued', accessor: (r) => new Date(r.issuedAt).toLocaleDateString() },
    { header: 'Status', accessor: (r) => <Badge variant={r.isRevoked ? 'danger' : 'success'}>{r.isRevoked ? 'Revoked' : 'Valid'}</Badge> },
    { header: 'Actions', accessor: (r) => (
      <div className="flex gap-2">
        <a href={`/verify/${r.certificateId}`} target="_blank" className="text-primary-600"><Eye size={15} /></a>
        {!r.isRevoked && <button onClick={() => handleRevoke(r._id)} className="text-red-500 text-xs">Revoke</button>}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Certificates</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Issued certificates and template management</p>
      </div>
      <div className="card flex items-center gap-4">
        <Award className="text-primary-600" size={32} />
        <div>
          <p className="font-medium">Default Certificate Template</p>
          <p className="text-sm text-gray-500">Auto-generated with student name, course, completion date, QR code, and signature</p>
        </div>
      </div>
      <DataTable columns={columns} data={certs} loading={loading} emptyMessage="No certificates issued yet." />
    </div>
  );
};
export default CertificateTemplates;
