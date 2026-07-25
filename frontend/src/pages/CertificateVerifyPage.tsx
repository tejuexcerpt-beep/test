import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Cpu } from 'lucide-react';
import api from '../api/axios';
import Loader from '../components/common/Loader';

const CertificateVerifyPage: React.FC = () => {
  const { certId } = useParams();
  const [data, setData] = useState<any>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/certificates/verify/${certId}`)
      .then(res => { setData(res.data.data); setIsValid(res.data.isValid); })
      .catch(() => setIsValid(false))
      .finally(() => setLoading(false));
  }, [certId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white"><Cpu size={18} /></div>
            SMaRT Simulator
          </Link>
        </div>
        <div className="card text-center">
          {loading ? <Loader /> : isValid ? (
            <>
              <CheckCircle className="mx-auto text-green-500 mb-4" size={56} />
              <h2 className="text-xl font-bold mb-2">Certificate Verified</h2>
              <p className="text-sm text-gray-500 mb-4">This is an authentic certificate issued by SMaRT Simulator.</p>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-left space-y-2 text-sm">
                <div><span className="text-gray-500">Student:</span> <span className="font-medium">{data.studentName}</span></div>
                <div><span className="text-gray-500">Course:</span> <span className="font-medium">{data.courseName}</span></div>
                <div><span className="text-gray-500">Completion Date:</span> <span className="font-medium">{new Date(data.completionDate).toLocaleDateString()}</span></div>
                <div><span className="text-gray-500">Certificate ID:</span> <span className="font-mono text-xs">{data.certificateId}</span></div>
              </div>
            </>
          ) : (
            <>
              <XCircle className="mx-auto text-red-500 mb-4" size={56} />
              <h2 className="text-xl font-bold mb-2">Invalid Certificate</h2>
              <p className="text-sm text-gray-500">This certificate could not be verified or has been revoked.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateVerifyPage;
