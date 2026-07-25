import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Target, Star, PlusCircle, Trash2, ChevronDown, ChevronUp, CheckCircle2, Circle } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { Employee, PerformanceReview } from '../../types/hr';
import { getEmployees } from '../../api/hr';
import {
  getReviews, createReview, updateReview, addGoal, updateGoal, deleteReview,
} from '../../api/hr';

const statusVariant = (status: string) => {
  if (status === 'completed') return 'success';
  if (status === 'submitted') return 'warning';
  return 'default';
};

const goalStatusVariant = (status: string) => {
  if (status === 'completed') return 'success';
  if (status === 'missed') return 'danger';
  if (status === 'in_progress') return 'warning';
  return 'default';
};

const Performance: React.FC = () => {
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const [form, setForm] = useState({ employeeId: '', reviewCycle: '' });
  const [newGoal, setNewGoal] = useState<Record<string, { title: string; weight: string }>>({});
  const [reviewDraft, setReviewDraft] = useState<Record<string, { strengths: string; improvements: string; reviewerComments: string; overallRating: string }>>({});

  const load = async () => {
    setLoading(true);
    try {
      const [rev, emp] = await Promise.all([getReviews(), getEmployees({ limit: 200 })]);
      setReviews(rev);
      setEmployees(emp.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load performance data');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.reviewCycle.trim()) return toast.error('Select an employee and enter a review cycle');
    try {
      await createReview({ employeeId: form.employeeId, reviewCycle: form.reviewCycle.trim() });
      toast.success('Review cycle started');
      setForm({ employeeId: '', reviewCycle: '' });
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create review');
    }
  };

  const handleAddGoal = async (reviewId: string) => {
    const draft = newGoal[reviewId];
    if (!draft?.title?.trim()) return toast.error('Goal title is required');
    try {
      await addGoal(reviewId, { title: draft.title.trim(), weight: Number(draft.weight) || 0 });
      toast.success('Goal added');
      setNewGoal({ ...newGoal, [reviewId]: { title: '', weight: '' } });
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add goal');
    }
  };

  const handleToggleGoal = async (reviewId: string, goalId: string, currentStatus: string) => {
    try {
      await updateGoal(reviewId, goalId, { status: currentStatus === 'completed' ? 'pending' : 'completed' });
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update goal');
    }
  };

  const handleSaveReview = async (reviewId: string) => {
    const draft = reviewDraft[reviewId];
    if (!draft) return;
    try {
      await updateReview(reviewId, {
        strengths: draft.strengths,
        improvements: draft.improvements,
        reviewerComments: draft.reviewerComments,
        overallRating: Number(draft.overallRating) || undefined,
        status: 'submitted',
      });
      toast.success('Review saved');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save review');
    }
  };

  const handleComplete = async (reviewId: string) => {
    try {
      await updateReview(reviewId, { status: 'completed' });
      toast.success('Review marked as completed');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to complete review');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this performance review permanently?')) return;
    try {
      await deleteReview(id);
      toast.success('Review deleted');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    }
  };

  const getDraft = (reviewId: string, review: PerformanceReview) =>
    reviewDraft[reviewId] || {
      strengths: review.strengths || '',
      improvements: review.improvements || '',
      reviewerComments: review.reviewerComments || '',
      overallRating: review.overallRating ? String(review.overallRating) : '',
    };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Performance Management</h1>

      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Target size={18} /> Start New Review Cycle</h3>
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
          <select value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="input-field flex-1">
            <option value="">Select employee...</option>
            {employees.filter((e) => e.userId).map((e) => (
              <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName} ({e.employeeId})</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Review cycle, e.g. Q1 2026"
            value={form.reviewCycle}
            onChange={(e) => setForm({ ...form, reviewCycle: e.target.value })}
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary px-4 py-2 whitespace-nowrap">Start Review</button>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : reviews.length === 0 ? (
        <div className="card text-center py-10 text-gray-400">No performance reviews yet.</div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const name = rev.employeeId?.userId ? `${rev.employeeId.userId.firstName} ${rev.employeeId.userId.lastName}` : 'Unknown employee';
            const isOpen = expanded === rev._id;
            const totalGoals = rev.goals.length;
            const completedGoals = rev.goals.filter((g) => g.status === 'completed').length;
            const draft = getDraft(rev._id, rev);

            return (
              <div key={rev._id} className="card">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(isOpen ? null : rev._id)}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-xs text-gray-500">{rev.reviewCycle} · {totalGoals ? `${completedGoals}/${totalGoals} goals completed` : 'No goals yet'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {rev.overallRating && (
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star size={16} fill="currentColor" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{rev.overallRating}/5</span>
                      </div>
                    )}
                    <Badge variant={statusVariant(rev.status)}>{rev.status}</Badge>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(rev._id); }} className="text-red-500 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                    {isOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Goals</h4>
                      <div className="space-y-2">
                        {rev.goals.map((goal) => (
                          <div key={goal._id} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                            <button onClick={() => handleToggleGoal(rev._id, goal._id, goal.status)}>
                              {goal.status === 'completed' ? <CheckCircle2 size={18} className="text-green-600" /> : <Circle size={18} className="text-gray-400" />}
                            </button>
                            <div className="flex-1">
                              <p className={`text-sm ${goal.status === 'completed' ? 'line-through text-gray-400' : ''}`}>{goal.title}</p>
                              {goal.weight > 0 && <p className="text-xs text-gray-400">Weight: {goal.weight}%</p>}
                            </div>
                            <Badge variant={goalStatusVariant(goal.status)}>{goal.status.replace('_', ' ')}</Badge>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 mt-3">
                        <input
                          type="text"
                          placeholder="New goal title..."
                          value={newGoal[rev._id]?.title || ''}
                          onChange={(e) => setNewGoal({ ...newGoal, [rev._id]: { ...newGoal[rev._id], title: e.target.value, weight: newGoal[rev._id]?.weight || '' } })}
                          className="input-field flex-1 text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Weight %"
                          value={newGoal[rev._id]?.weight || ''}
                          onChange={(e) => setNewGoal({ ...newGoal, [rev._id]: { ...newGoal[rev._id], weight: e.target.value, title: newGoal[rev._id]?.title || '' } })}
                          className="input-field w-28 text-sm"
                        />
                        <button onClick={() => handleAddGoal(rev._id)} className="btn-secondary text-sm px-3 py-1.5 inline-flex items-center gap-1">
                          <PlusCircle size={14} /> Add Goal
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold mb-2">Review Details</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="label-field">Overall Rating (1-5)</label>
                          <input
                            type="number" min={1} max={5}
                            value={draft.overallRating}
                            onChange={(e) => setReviewDraft({ ...reviewDraft, [rev._id]: { ...draft, overallRating: e.target.value } })}
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="label-field">Strengths</label>
                          <input
                            type="text"
                            value={draft.strengths}
                            onChange={(e) => setReviewDraft({ ...reviewDraft, [rev._id]: { ...draft, strengths: e.target.value } })}
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="label-field">Areas for Improvement</label>
                          <input
                            type="text"
                            value={draft.improvements}
                            onChange={(e) => setReviewDraft({ ...reviewDraft, [rev._id]: { ...draft, improvements: e.target.value } })}
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="label-field">Reviewer Comments</label>
                          <input
                            type="text"
                            value={draft.reviewerComments}
                            onChange={(e) => setReviewDraft({ ...reviewDraft, [rev._id]: { ...draft, reviewerComments: e.target.value } })}
                            className="input-field"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => handleSaveReview(rev._id)} className="btn-primary text-sm px-3 py-1.5">Save Review</button>
                        {rev.status !== 'completed' && (
                          <button onClick={() => handleComplete(rev._id)} className="btn-secondary text-sm px-3 py-1.5">Mark as Completed</button>
                        )}
                      </div>
                    </div>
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

export default Performance;