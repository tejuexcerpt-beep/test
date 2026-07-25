import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, CheckCircle2, Circle, Trash2, PlusCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { Employee, OnboardingRecord } from '../../types/hr';
import {
  getOnboardings, getEmployeesWithoutOnboarding, startOnboarding,
  updateOnboardingTaskStatus, addOnboardingTask, deleteOnboarding,
} from '../../api/hr';

const categoryLabels: Record<string, string> = {
  documentation: 'Documentation',
  it_setup: 'IT Setup',
  hr: 'HR',
  training: 'Training',
  compliance: 'Compliance',
  other: 'Other',
};

const statusVariant = (status: string) => {
  if (status === 'completed') return 'success';
  if (status === 'on_hold') return 'warning';
  return 'default';
};

const Onboarding: React.FC = () => {
  const [records, setRecords] = useState<OnboardingRecord[]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({ title: '', category: 'other' });
  const [addingTaskFor, setAddingTaskFor] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [recs, avail] = await Promise.all([getOnboardings(), getEmployeesWithoutOnboarding()]);
      setRecords(recs);
      setAvailableEmployees(avail);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load onboarding data');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStart = async () => {
    if (!selectedEmployee) return toast.error('Select an employee first');
    try {
      await startOnboarding({ employeeId: selectedEmployee });
      toast.success('Onboarding started');
      setSelectedEmployee('');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to start onboarding');
    }
  };

  const handleToggleTask = async (recordId: string, taskId: string, currentStatus: string) => {
    try {
      await updateOnboardingTaskStatus(recordId, taskId, currentStatus === 'completed' ? 'pending' : 'completed');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleAddTask = async (recordId: string) => {
    if (!newTask.title.trim()) return toast.error('Task title is required');
    try {
      await addOnboardingTask(recordId, newTask);
      toast.success('Task added');
      setNewTask({ title: '', category: 'other' });
      setAddingTaskFor(null);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add task');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this onboarding record permanently?')) return;
    try {
      await deleteOnboarding(id);
      toast.success('Onboarding record deleted');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Employee Onboarding</h1>

      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><UserPlus size={18} /> Start New Onboarding</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} className="input-field flex-1">
            <option value="">Select a newly joined employee...</option>
            {availableEmployees.filter((e) => e.userId).map((e) => (
              <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName} ({e.employeeId})</option>
            ))}
          </select>
          <button onClick={handleStart} className="btn-primary px-4 py-2 whitespace-nowrap">Start Onboarding</button>
        </div>
        {availableEmployees.length === 0 && (
          <p className="text-xs text-gray-400 mt-2">All employees already have an onboarding record.</p>
        )}
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : records.length === 0 ? (
        <div className="card text-center py-10 text-gray-400">No onboarding records yet.</div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => {
            const name = rec.employeeId?.userId ? `${rec.employeeId.userId.firstName} ${rec.employeeId.userId.lastName}` : 'Unknown employee';
            const isOpen = expanded === rec._id;
            return (
              <div key={rec._id} className="card">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(isOpen ? null : rec._id)}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-xs text-gray-500">{rec.employeeId?.designation || '—'} · {rec.employeeId?.department || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-2 w-40">
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-2 bg-primary-500 rounded-full" style={{ width: `${rec.progress}%` }} />
                      </div>
                      <span className="text-xs text-gray-500">{rec.progress}%</span>
                    </div>
                    <Badge variant={statusVariant(rec.status)}>{rec.status.replace('_', ' ')}</Badge>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(rec._id); }} className="text-red-500 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                    {isOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
                    {rec.tasks.map((task) => (
                      <div key={task._id} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                        <button onClick={() => handleToggleTask(rec._id, task._id, task.status)}>
                          {task.status === 'completed' ? <CheckCircle2 size={18} className="text-green-600" /> : <Circle size={18} className="text-gray-400" />}
                        </button>
                        <div className="flex-1">
                          <p className={`text-sm ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>{task.title}</p>
                          <p className="text-xs text-gray-400">{categoryLabels[task.category] || task.category}</p>
                        </div>
                      </div>
                    ))}

                    {addingTaskFor === rec._id ? (
                      <div className="flex flex-col sm:flex-row gap-2 mt-3">
                        <input
                          type="text"
                          placeholder="New task title..."
                          value={newTask.title}
                          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                          className="input-field flex-1 text-sm"
                        />
                        <select value={newTask.category} onChange={(e) => setNewTask({ ...newTask, category: e.target.value })} className="input-field text-sm w-auto">
                          {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                        <button onClick={() => handleAddTask(rec._id)} className="btn-primary text-sm px-3 py-1.5">Add</button>
                        <button onClick={() => setAddingTaskFor(null)} className="btn-secondary text-sm px-3 py-1.5">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => setAddingTaskFor(rec._id)} className="text-primary-600 text-sm font-medium inline-flex items-center gap-1 mt-2">
                        <PlusCircle size={14} /> Add custom task
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Onboarding;