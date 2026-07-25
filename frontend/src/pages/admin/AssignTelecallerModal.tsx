import React, { useEffect, useState } from 'react';
import { User, Phone, Mail, X, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../common/Modal';
import Badge from '../common/Badge';

interface Telecaller {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  onAssigned: () => void;
}

const AssignTelecallerModal: React.FC<Props> = ({ isOpen, onClose, student, onAssigned }) => {
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [selectedTelecaller, setSelectedTelecaller] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchTelecallers();
    }
  }, [isOpen]);

  const fetchTelecallers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/telecallers');
      setTelecallers(res.data.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load telecallers');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedTelecaller) {
      toast.error('Please select a telecaller');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/users/${student._id}/assign-telecaller`, {
        telecallerId: selectedTelecaller,
        notes,
      });
      toast.success(`Telecaller assigned to ${student.firstName} ${student.lastName}`);
      onAssigned();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to assign telecaller');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Telecaller" size="lg">
      <div className="space-y-4">
        {/* Student Info */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-500 mb-2">Student Details</h4>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold">
              {student.firstName?.[0]}{student.lastName?.[0]}
            </div>
            <div>
              <p className="font-medium">{student.firstName} {student.lastName}</p>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Mail size={14} /> {student.email}
                </span>
                {student.phone && (
                  <span className="flex items-center gap-1">
                    <Phone size={14} /> {student.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Telecaller Selection */}
        <div>
          <label className="label-field">Select Telecaller *</label>
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 size={24} className="animate-spin text-primary-600" />
            </div>
          ) : telecallers.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <User size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No telecallers available</p>
              <p className="text-xs">Please create a telecaller user first</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {telecallers.map((tc) => (
                <label
                  key={tc._id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedTelecaller === tc._id
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="telecaller"
                    value={tc._id}
                    checked={selectedTelecaller === tc._id}
                    onChange={() => setSelectedTelecaller(tc._id)}
                    className="w-4 h-4 text-primary-600"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{tc.firstName} {tc.lastName}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Mail size={12} /> {tc.email}</span>
                      {tc.phone && <span className="flex items-center gap-1"><Phone size={12} /> {tc.phone}</span>}
                    </div>
                  </div>
                  <Badge variant={tc.status === 'active' ? 'success' : 'default'}>
                    {tc.status}
                  </Badge>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="label-field">Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes for the telecaller..."
            className="input-field"
            rows={3}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={submitting || !selectedTelecaller || telecallers.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Check size={16} />
                Assign Telecaller
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AssignTelecallerModal;