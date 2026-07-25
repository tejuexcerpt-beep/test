import React, { useEffect, useState } from 'react';
import { Award, Download, ExternalLink, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

interface Certificate {
  _id: string;
  certificateId: string;
  studentName: string;
  courseName: string;
  issuedAt: string;
  isRevoked: boolean;
  pdfUrl: string;
  verificationUrl: string;
  userId?: { firstName: string; lastName: string; email: string };
  courseId?: { title: string };
}

const PartnerCertificates: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchCertificates();
  }, [page]);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/partner/admissions', { 
        params: { page, limit: 20, certificateIssued: true }
      });
      // Transform admissions to certificates
      const certs = res.data.data
        .filter((a: any) => a.certificateIssued)
        .map((a: any) => ({
          _id: a._id,
          certificateId: a.certificateId?.certificateId || 'N/A',
          studentName: `${a.firstName} ${a.lastName}`,
          courseName: a.courseName || a.courseId?.title || 'N/A',
          issuedAt: a.certificateIssuedAt || a.updatedAt,
          isRevoked: false,
          pdfUrl: a.certificateId?.pdfUrl || '',
          verificationUrl: a.certificateId?.verificationUrl || '',
          userId: a.studentId,
          courseId: a.courseId,
        }));
      setCertificates(certs);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to fetch certificates');
    } finally {
      setLoading(false);
    }
  };

  const columns: Column<Certificate>[] = [
    {
      header: 'Certificate ID',
      accessor: (row) => <span className="font-mono text-xs">{row.certificateId}</span>,
    },
    {
      header: 'Student',
      accessor: (row) => row.studentName,
    },
    {
      header: 'Course',
      accessor: (row) => row.courseName,
    },
    {
      header: 'Issued Date',
      accessor: (row) => new Date(row.issuedAt).toLocaleDateString(),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={row.isRevoked ? 'danger' : 'success'}>
          {row.isRevoked ? 'Revoked' : 'Valid'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-2">
          {row.pdfUrl && (
            <a
              href={row.pdfUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs px-2 py-1 flex items-center gap-1"
            >
              <Download size={12} /> PDF
            </a>
          )}
          {row.verificationUrl && (
            <a
              href={row.verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
            >
              <ExternalLink size={12} /> Verify
            </a>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award size={24} className="text-primary-600" />
          Certificates
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          View all certificates issued to your students
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Issued</p>
              <p className="text-2xl font-bold">{pagination.total}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
              <Award size={22} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Valid</p>
              <p className="text-2xl font-bold text-green-600">
                {certificates.filter(c => !c.isRevoked).length}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <CheckCircle size={22} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Revoked</p>
              <p className="text-2xl font-bold text-red-600">
                {certificates.filter(c => c.isRevoked).length}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
              <Clock size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Certificates Table */}
      <DataTable
        columns={columns}
        data={certificates}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No certificates issued yet."
      />
    </div>
  );
};

export default PartnerCertificates;