import React, { useEffect, useState } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Trash2,
  Eye,
  Download,
  Plus,
  Loader2,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface Document {
  _id: string;
  type: string;
  url: string;
  fileName: string;
  uploadedAt: string;
  verified: boolean;
  verifiedAt: string;
  verifiedBy: string;
  comments: string;
}

interface KYCStatus {
  kycStatus: string;
  documents: Document[];
  submittedAt: string;
  verifiedAt: string;
  rejectionReason: string;
  rejectedAt: string;
  verifiedBy: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  rejectedBy: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
}

const PartnerKYC: React.FC = () => {
  const [kycData, setKycData] = useState<KYCStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [documentTypes, setDocumentTypes] = useState<string[]>([]);
  const [comments, setComments] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchKYCStatus = async (silent: boolean = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/partner/kyc/status');
      // Ensure we always have a valid data object
      const data = res.data.data || {};
      setKycData({
        kycStatus: data.kycStatus || 'not_submitted',
        documents: data.documents || [],
        submittedAt: data.submittedAt || null,
        verifiedAt: data.verifiedAt || null,
        rejectionReason: data.rejectionReason || null,
        rejectedAt: data.rejectedAt || null,
        verifiedBy: data.verifiedBy || null,
        rejectedBy: data.rejectedBy || null,
      });
    } catch (err: any) {
      if (!silent) {
        toast.error(err.response?.data?.message || 'Failed to fetch KYC status');
      }
      // Set default empty state
      setKycData({
        kycStatus: 'not_submitted',
        documents: [],
        submittedAt: null,
        verifiedAt: null,
        rejectionReason: null,
        rejectedAt: null,
        verifiedBy: null,
        rejectedBy: null,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKYCStatus(false);
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchKYCStatus(true);
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchKYCStatus(false);
    setRefreshing(false);
    toast.success('KYC status refreshed');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...files]);
      
      const types = files.map(() => 'other');
      setDocumentTypes(prev => [...prev, ...types]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setDocumentTypes(prev => prev.filter((_, i) => i !== index));
  };

  const updateDocumentType = (index: number, type: string) => {
    setDocumentTypes(prev => {
      const newTypes = [...prev];
      newTypes[index] = type;
      return newTypes;
    });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one document');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => formData.append('documents', file));
      formData.append('documentTypes', JSON.stringify(documentTypes));
      if (comments) formData.append('comments', comments);

      const response = await api.post('/partner/kyc/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      toast.success(response.data.message || 'KYC documents uploaded successfully!');
      setShowUploadModal(false);
      setSelectedFiles([]);
      setDocumentTypes([]);
      setComments('');
      await fetchKYCStatus(false);
    } catch (err: any) {
      console.error('Upload error:', err);
      toast.error(err.response?.data?.message || 'Failed to upload documents');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await api.delete(`/partner/kyc/document/${docId}`);
      toast.success('Document deleted');
      await fetchKYCStatus(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete document');
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'verified': 'success',
      'submitted': 'warning',
      'pending': 'warning',
      'rejected': 'danger',
      'not_submitted': 'default',
    };
    return map[status] || 'default';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'submitted':
      case 'pending':
        return <Clock size={20} className="text-yellow-500" />;
      case 'rejected':
        return <XCircle size={20} className="text-red-500" />;
      default:
        return <AlertCircle size={20} className="text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      'verified': '✅ Verified',
      'submitted': '⏳ Under Review',
      'pending': '⏳ Under Review',
      'rejected': '❌ Rejected',
      'not_submitted': '📝 Not Submitted',
    };
    return map[status] || status;
  };

  const documentTypeLabels: Record<string, string> = {
    pan_card: 'PAN Card',
    aadhar_card: 'Aadhar Card',
    gst_certificate: 'GST Certificate',
    business_license: 'Business License',
    bank_statement: 'Bank Statement',
    profile_photo: 'Profile Photo',
    other: 'Other Document',
  };

  if (loading) return <Loader size={48} />;

  // Safely access documents array
  const documents = kycData?.documents || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">KYC Verification</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Submit your documents for KYC verification
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-secondary text-sm inline-flex items-center gap-1"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          {(kycData?.kycStatus !== 'verified' && kycData?.kycStatus !== 'submitted') && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Upload size={18} /> Upload Documents
            </button>
          )}
        </div>
      </div>

      {/* KYC Status Card */}
      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            {kycData && getStatusIcon(kycData.kycStatus)}
            <div>
              <h2 className="text-xl font-semibold">
                {kycData ? getStatusText(kycData.kycStatus) : 'Loading...'}
              </h2>
              {kycData?.submittedAt && (
                <p className="text-sm text-gray-500">
                  Submitted on: {new Date(kycData.submittedAt).toLocaleDateString()}
                </p>
              )}
              {kycData?.verifiedAt && (
                <p className="text-sm text-green-600">
                  Verified on: {new Date(kycData.verifiedAt).toLocaleDateString()}
                </p>
              )}
              {kycData?.rejectedAt && (
                <p className="text-sm text-red-600">
                  Rejected on: {new Date(kycData.rejectedAt).toLocaleDateString()}
                </p>
              )}
              {kycData?.rejectionReason && (
                <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">
                    Rejection Reason:
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-300">
                    {kycData.rejectionReason}
                  </p>
                </div>
              )}
              {kycData?.verifiedBy && kycData.kycStatus === 'verified' && (
                <p className="text-sm text-gray-500">
                  Verified by: {kycData.verifiedBy.firstName} {kycData.verifiedBy.lastName}
                </p>
              )}
              {kycData?.rejectedBy && kycData.kycStatus === 'rejected' && (
                <p className="text-sm text-gray-500">
                  Rejected by: {kycData.rejectedBy.firstName} {kycData.rejectedBy.lastName}
                </p>
              )}
            </div>
          </div>
          <Badge variant={kycData ? getStatusBadge(kycData.kycStatus) : 'default'}>
            {kycData ? kycData.kycStatus.replace('_', ' ') : 'Loading...'}
          </Badge>
        </div>
      </div>

      {/* Documents List - Using safe documents array */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Uploaded Documents</h3>
          <span className="text-sm text-gray-500">
            {documents.length} documents uploaded
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>No documents uploaded yet.</p>
            {(kycData?.kycStatus !== 'verified' && kycData?.kycStatus !== 'submitted') && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="btn-primary text-sm mt-4 inline-flex items-center gap-2"
              >
                <Upload size={16} /> Upload Now
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <div key={doc._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {documentTypeLabels[doc.type] || doc.type}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{doc.fileName}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                  {doc.verified ? (
                    <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                  ) : (
                    <Clock size={18} className="text-yellow-500 flex-shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1 py-1"
                  >
                    <Eye size={14} /> View
                  </a>
                  <a
                    href={doc.url}
                    download
                    className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1 py-1"
                  >
                    <Download size={14} /> Download
                  </a>
                  {(kycData?.kycStatus !== 'verified' && kycData?.kycStatus !== 'submitted') && (
                    <button
                      onClick={() => handleDeleteDocument(doc._id)}
                      className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                {doc.comments && (
                  <p className="text-xs text-gray-500 mt-2 italic">📝 {doc.comments}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setSelectedFiles([]);
          setDocumentTypes([]);
          setComments('');
        }}
        title="Upload KYC Documents"
        size="lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          {/* File Upload */}
          <div>
            <label className="label-field">Select Documents</label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload size={32} className="text-gray-400" />
                <p className="text-sm text-gray-500">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-400">
                  Supported: Images, PDF, DOC (Max 10MB each)
                </p>
              </label>
            </div>
          </div>

          {/* Selected Files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Selected Files:</p>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <FileText size={18} className="text-primary-600 flex-shrink-0" />
                    <span className="text-sm flex-1 truncate">{file.name}</span>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                    <select
                      value={documentTypes[index] || 'other'}
                      onChange={(e) => updateDocumentType(index, e.target.value)}
                      className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0"
                    >
                      <option value="pan_card">PAN Card</option>
                      <option value="aadhar_card">Aadhar Card</option>
                      <option value="gst_certificate">GST Certificate</option>
                      <option value="business_license">Business License</option>
                      <option value="bank_statement">Bank Statement</option>
                      <option value="profile_photo">Profile Photo</option>
                      <option value="other">Other</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded flex-shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div>
            <label className="label-field">Comments (Optional)</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add any additional information about your documents..."
              className="input-field"
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={() => {
                setShowUploadModal(false);
                setSelectedFiles([]);
                setDocumentTypes([]);
                setComments('');
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || selectedFiles.length === 0}
              className="btn-primary flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={16} /> Upload Documents
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PartnerKYC;