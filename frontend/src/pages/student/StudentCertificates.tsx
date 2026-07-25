import React, { useEffect, useState } from 'react';
import { Award, Download, ExternalLink } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const StudentCertificates: React.FC = () => {
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/certificates').then(res => setCerts(res.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <Loader size={40}/>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Certificates</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Download and share your achievements</p>
      </div>
      {certs.length === 0 ? (
        <div className="card text-center py-16">
          <Award size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4"/>
          <p className="text-gray-500">Complete a course to earn your first certificate!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {certs.map((c) => (
            <div key={c._id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                  <Award size={24}/>
                </div>
                <Badge variant={c.isRevoked ? 'danger' : 'success'}>{c.isRevoked ? 'Revoked' : 'Valid'}</Badge>
              </div>
              <h3 className="font-semibold mb-1">{c.courseName}</h3>
              <p className="text-xs text-gray-500 mb-1">Issued: {new Date(c.issuedAt).toLocaleDateString()}</p>
              <p className="text-xs font-mono text-gray-400 mb-3">{c.certificateId}</p>
              <div className="flex gap-2">
                {c.pdfUrl && (
                  <a href={c.pdfUrl} download target="_blank" rel="noreferrer" className="btn-primary text-xs flex items-center gap-1 flex-1 justify-center">
                    <Download size={13}/> Download PDF
                  </a>
                )}
                <a href={`/verify/${c.certificateId}`} target="_blank" rel="noreferrer" className="btn-secondary text-xs flex items-center gap-1 flex-1 justify-center">
                  <ExternalLink size={13}/> Verify
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default StudentCertificates;
