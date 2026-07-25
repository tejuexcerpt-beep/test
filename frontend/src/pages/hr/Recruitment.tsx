// import React, { useEffect, useState } from 'react';
// import {
//   Plus, Search, Filter, Calendar as CalendarIcon, Clock,
//   CheckCircle, Award, Briefcase, Eye, Trash2, Star as StarIcon,
//   ChevronRight, Grid, List,
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import Modal from '../../components/common/Modal';
// import { Job, Candidate, InterviewSchedule } from '../../types/hr';
// import {
//   getJobs, createJob, deleteJob,
//   getCandidates, createCandidate, updateCandidateStage, deleteCandidate,
//   getInterviews, scheduleInterview,
// } from '../../api/hr';

// const stages = ['Applied', 'Screening', 'Interview', 'Technical Test', 'Offer', 'Hired', 'Rejected'];

// const getStageColor = (stage: string) => {
//   switch (stage) {
//     case 'Applied': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
//     case 'Screening': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
//     case 'Interview': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
//     case 'Technical Test': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
//     case 'Offer': return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400';
//     case 'Hired': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
//     case 'Rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
//     default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
//   }
// };

// const emptyJobForm = { title: '', department: '', location: '', type: 'full_time', experienceRequired: '', salaryRangeMin: '', salaryRangeMax: '', description: '' };
// const emptyCandidateForm = { jobId: '', name: '', email: '', phone: '', experience: '', location: '', expectedSalary: '', skills: '' };
// const emptyInterviewForm = { candidateId: '', scheduledAt: '', mode: 'virtual', location: '', round: 'Round 1' };

// const Recruitment: React.FC = () => {
//   const [view, setView] = useState<'kanban' | 'list'>('kanban');
//   const [searchTerm, setSearchTerm] = useState('');

//   const [jobs, setJobs] = useState<Job[]>([]);
//   const [candidates, setCandidates] = useState<Candidate[]>([]);
//   const [interviews, setInterviews] = useState<InterviewSchedule[]>([]);
//   const [loading, setLoading] = useState(true);

//   const [showJobModal, setShowJobModal] = useState(false);
//   const [jobForm, setJobForm] = useState(emptyJobForm);

//   const [showCandidateModal, setShowCandidateModal] = useState(false);
//   const [candidateForm, setCandidateForm] = useState(emptyCandidateForm);

//   const [showInterviewModal, setShowInterviewModal] = useState(false);
//   const [interviewForm, setInterviewForm] = useState(emptyInterviewForm);

//   const load = async () => {
//     setLoading(true);
//     try {
//       const [j, c, i] = await Promise.all([getJobs(), getCandidates(), getInterviews({ upcoming: 'true' })]);
//       setJobs(j);
//       setCandidates(c);
//       setInterviews(i);
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to load recruitment data');
//     }
//     setLoading(false);
//   };

//   useEffect(() => { load(); }, []);

//   const handlePostJob = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!jobForm.title.trim()) return toast.error('Job title is required');
//     try {
//       await createJob({
//         ...jobForm,
//         salaryRangeMin: jobForm.salaryRangeMin ? Number(jobForm.salaryRangeMin) : undefined,
//         salaryRangeMax: jobForm.salaryRangeMax ? Number(jobForm.salaryRangeMax) : undefined,
//       } as any);
//       toast.success('Job posted successfully');
//       setShowJobModal(false);
//       setJobForm(emptyJobForm);
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to post job');
//     }
//   };

//   const handleAddCandidate = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!candidateForm.jobId || !candidateForm.name.trim() || !candidateForm.email.trim()) {
//       return toast.error('Job, name, and email are required');
//     }
//     try {
//       await createCandidate({
//         ...candidateForm,
//         skills: candidateForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
//       } as any);
//       toast.success('Candidate added');
//       setShowCandidateModal(false);
//       setCandidateForm(emptyCandidateForm);
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to add candidate');
//     }
//   };

//   const handleMoveStage = async (candidate: Candidate, direction: 'next' | 'prev') => {
//     const idx = stages.indexOf(candidate.stage);
//     const nextIdx = direction === 'next' ? idx + 1 : idx - 1;
//     if (nextIdx < 0 || nextIdx >= stages.length - 1) return; // don't auto-move into "Rejected"
//     try {
//       await updateCandidateStage(candidate._id, stages[nextIdx]);
//       toast.success(`Moved to ${stages[nextIdx]}`);
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update stage');
//     }
//   };

//   const handleReject = async (candidate: Candidate) => {
//     const reason = window.prompt('Reason for rejection (optional):') || undefined;
//     try {
//       await updateCandidateStage(candidate._id, 'Rejected', reason);
//       toast.success('Candidate rejected');
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to reject candidate');
//     }
//   };

//   const handleDeleteCandidate = async (id: string) => {
//     if (!window.confirm('Remove this candidate permanently?')) return;
//     try {
//       await deleteCandidate(id);
//       toast.success('Candidate removed');
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to remove candidate');
//     }
//   };

//   const handleDeleteJob = async (id: string) => {
//     if (!window.confirm('Delete this job posting?')) return;
//     try {
//       await deleteJob(id);
//       toast.success('Job deleted');
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to delete job');
//     }
//   };

//   const openScheduleInterview = (candidateId: string) => {
//     setInterviewForm({ ...emptyInterviewForm, candidateId });
//     setShowInterviewModal(true);
//   };

//   const handleScheduleInterview = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!interviewForm.candidateId || !interviewForm.scheduledAt) return toast.error('Candidate and date/time are required');
//     try {
//       await scheduleInterview(interviewForm);
//       toast.success('Interview scheduled');
//       setShowInterviewModal(false);
//       setInterviewForm(emptyInterviewForm);
//       load();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to schedule interview');
//     }
//   };

//   const filteredCandidates = candidates.filter((c) =>
//     c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase())),
//   );

//   const jobTitle = (c: Candidate) => (typeof c.jobId === 'object' ? c.jobId.title : '');

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl font-bold">Recruitment (ATS)</h1>
//           <p className="text-sm text-gray-500">Manage job postings, applications, and interviews</p>
//         </div>
//         <div className="flex gap-2">
//           <button onClick={() => setView(view === 'kanban' ? 'list' : 'kanban')} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1">
//             {view === 'kanban' ? <List size={16} /> : <Grid size={16} />}
//             {view === 'kanban' ? 'List View' : 'Kanban View'}
//           </button>
//           <button onClick={() => setShowCandidateModal(true)} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-2">
//             <Plus size={16} /> Add Candidate
//           </button>
//           <button onClick={() => setShowJobModal(true)} className="btn-primary text-sm px-4 py-1.5 flex items-center gap-2">
//             <Plus size={16} /> Post New Job
//           </button>
//         </div>
//       </div>

//       <div className="flex flex-col sm:flex-row gap-3">
//         <div className="flex-1 relative">
//           <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search candidates or skills..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="input-field pl-10"
//           />
//         </div>
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
//         {[
//           { label: 'Total Applications', value: candidates.length, icon: Filter, color: 'blue' },
//           { label: 'Interviews', value: candidates.filter((c) => c.stage === 'Interview').length, icon: CalendarIcon, color: 'purple' },
//           { label: 'Technical Test', value: candidates.filter((c) => c.stage === 'Technical Test').length, icon: Clock, color: 'orange' },
//           { label: 'Offers', value: candidates.filter((c) => c.stage === 'Offer').length, icon: Award, color: 'pink' },
//           { label: 'Hired', value: candidates.filter((c) => c.stage === 'Hired').length, icon: CheckCircle, color: 'green' },
//         ].map((stat) => (
//           <div key={stat.label} className="card">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm text-gray-500">{stat.label}</p>
//                 <p className="text-xl font-bold">{stat.value}</p>
//               </div>
//               <div className={`p-2 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-full`}>
//                 <stat.icon size={18} className={`text-${stat.color}-600 dark:text-${stat.color}-400`} />
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {loading ? (
//         <div className="text-center py-10 text-gray-400">Loading...</div>
//       ) : view === 'kanban' ? (
//         <div className="overflow-x-auto">
//           <div className="flex gap-4 min-w-max pb-4">
//             {stages.map((stage) => {
//               const stageCandidates = filteredCandidates.filter((c) => c.stage === stage);
//               return (
//                 <div key={stage} className="w-64 flex-shrink-0">
//                   <div className={`${getStageColor(stage)} rounded-lg px-3 py-2 mb-2 flex items-center justify-between`}>
//                     <span className="text-sm font-semibold">{stage}</span>
//                     <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{stageCandidates.length}</span>
//                   </div>
//                   <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
//                     {stageCandidates.map((candidate) => (
//                       <div key={candidate._id} className="card hover:shadow-lg transition-shadow p-3">
//                         <div className="flex items-start gap-2">
//                           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
//                             {candidate.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <p className="font-medium text-sm truncate">{candidate.name}</p>
//                             <p className="text-xs text-gray-500 truncate">{jobTitle(candidate)}</p>
//                           </div>
//                         </div>
//                         <div className="mt-2 flex flex-wrap gap-1">
//                           {candidate.skills.slice(0, 2).map((skill) => (
//                             <span key={skill} className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{skill}</span>
//                           ))}
//                           {candidate.skills.length > 2 && <span className="text-[10px] text-gray-400">+{candidate.skills.length - 2}</span>}
//                         </div>
//                         <div className="mt-2 flex items-center justify-between">
//                           <div className="flex items-center gap-1">
//                             <StarIcon size={12} className="text-yellow-500 fill-yellow-500" />
//                             <span className="text-xs font-medium">{candidate.rating || '—'}</span>
//                           </div>
//                           <div className="flex gap-1">
//                             <button onClick={() => openScheduleInterview(candidate._id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-xs" title="Schedule interview">
//                               <CalendarIcon size={14} />
//                             </button>
//                             {stage !== 'Rejected' && stage !== 'Hired' && (
//                               <button onClick={() => handleMoveStage(candidate, 'next')} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-xs" title="Move to next stage">
//                                 <ChevronRight size={14} />
//                               </button>
//                             )}
//                             <button onClick={() => handleDeleteCandidate(candidate._id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-xs text-red-500" title="Remove">
//                               <Trash2 size={14} />
//                             </button>
//                           </div>
//                         </div>
//                         {stage !== 'Rejected' && stage !== 'Hired' && (
//                           <button onClick={() => handleReject(candidate)} className="text-[11px] text-red-500 hover:underline mt-2">Reject candidate</button>
//                         )}
//                       </div>
//                     ))}
//                     {stageCandidates.length === 0 && (
//                       <div className="text-center py-4 text-sm text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg">No candidates</div>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       ) : (
//         <div className="card overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead className="bg-gray-50 dark:bg-gray-900">
//                 <tr>
//                   <th className="text-left p-3 font-medium text-gray-500">Candidate</th>
//                   <th className="text-left p-3 font-medium text-gray-500">Job</th>
//                   <th className="text-left p-3 font-medium text-gray-500">Stage</th>
//                   <th className="text-left p-3 font-medium text-gray-500">Experience</th>
//                   <th className="text-left p-3 font-medium text-gray-500">Skills</th>
//                   <th className="text-left p-3 font-medium text-gray-500">Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredCandidates.map((candidate) => (
//                   <tr key={candidate._id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50">
//                     <td className="p-3">
//                       <p className="font-medium">{candidate.name}</p>
//                       <p className="text-xs text-gray-500">{candidate.email}</p>
//                     </td>
//                     <td className="p-3">{jobTitle(candidate)}</td>
//                     <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(candidate.stage)}`}>{candidate.stage}</span></td>
//                     <td className="p-3">{candidate.experience || '—'}</td>
//                     <td className="p-3">
//                       <div className="flex flex-wrap gap-1">
//                         {candidate.skills.slice(0, 2).map((s) => <span key={s} className="text-[10px] bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{s}</span>)}
//                       </div>
//                     </td>
//                     <td className="p-3">
//                       <button onClick={() => handleDeleteCandidate(candidate._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}

//       <div className="card">
//         <h3 className="font-semibold mb-4 flex items-center gap-2"><Briefcase size={18} /> Job Postings</h3>
//         <div className="overflow-x-auto">
//           <table className="w-full text-sm">
//             <thead className="bg-gray-50 dark:bg-gray-900">
//               <tr>
//                 <th className="text-left p-3 font-medium text-gray-500">Job Title</th>
//                 <th className="text-left p-3 font-medium text-gray-500">Department</th>
//                 <th className="text-left p-3 font-medium text-gray-500">Location</th>
//                 <th className="text-left p-3 font-medium text-gray-500">Applicants</th>
//                 <th className="text-left p-3 font-medium text-gray-500">Status</th>
//                 <th className="text-left p-3 font-medium text-gray-500">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {jobs.map((job) => (
//                 <tr key={job._id} className="border-t border-gray-100 dark:border-gray-800">
//                   <td className="p-3">
//                     <p className="font-medium">{job.title}</p>
//                     <p className="text-xs text-gray-500">{job.experienceRequired || '—'}</p>
//                   </td>
//                   <td className="p-3">{job.department || '—'}</td>
//                   <td className="p-3">{job.location || '—'}</td>
//                   <td className="p-3">{job.applicantsCount}</td>
//                   <td className="p-3">
//                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${job.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800'}`}>
//                       {job.status}
//                     </span>
//                   </td>
//                   <td className="p-3">
//                     <button onClick={() => handleDeleteJob(job._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
//                   </td>
//                 </tr>
//               ))}
//               {jobs.length === 0 && (
//                 <tr><td colSpan={6} className="text-center py-6 text-gray-400">No job postings yet.</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       <div className="card">
//         <h3 className="font-semibold mb-4 flex items-center gap-2"><CalendarIcon size={18} /> Upcoming Interviews</h3>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {interviews.map((iv) => (
//             <div key={iv._id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
//               <div className="flex items-start justify-between">
//                 <div>
//                   <p className="font-medium">{typeof iv.candidateId === 'object' ? iv.candidateId.name : ''}</p>
//                   <p className="text-sm text-gray-500">{typeof iv.jobId === 'object' ? iv.jobId?.title : ''}</p>
//                 </div>
//                 <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">{iv.mode}</span>
//               </div>
//               <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
//                 <span className="flex items-center gap-1"><CalendarIcon size={14} /> {new Date(iv.scheduledAt).toLocaleDateString()}</span>
//                 <span className="flex items-center gap-1"><Clock size={14} /> {new Date(iv.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
//               </div>
//             </div>
//           ))}
//           {interviews.length === 0 && <p className="text-sm text-gray-400">No upcoming interviews scheduled.</p>}
//         </div>
//       </div>

//       <Modal isOpen={showJobModal} onClose={() => setShowJobModal(false)} title="Post New Job">
//         <form onSubmit={handlePostJob} className="space-y-3">
//           <div><label className="label-field">Title *</label><input required value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} className="input-field" /></div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Department</label><input value={jobForm.department} onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })} className="input-field" /></div>
//             <div><label className="label-field">Location</label><input value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} className="input-field" /></div>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Experience Required</label><input value={jobForm.experienceRequired} onChange={(e) => setJobForm({ ...jobForm, experienceRequired: e.target.value })} className="input-field" placeholder="e.g. 3+ years" /></div>
//             <div><label className="label-field">Type</label>
//               <select value={jobForm.type} onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })} className="input-field">
//                 <option value="full_time">Full-time</option>
//                 <option value="part_time">Part-time</option>
//                 <option value="contract">Contract</option>
//                 <option value="internship">Internship</option>
//               </select>
//             </div>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Salary Min</label><input type="number" value={jobForm.salaryRangeMin} onChange={(e) => setJobForm({ ...jobForm, salaryRangeMin: e.target.value })} className="input-field" /></div>
//             <div><label className="label-field">Salary Max</label><input type="number" value={jobForm.salaryRangeMax} onChange={(e) => setJobForm({ ...jobForm, salaryRangeMax: e.target.value })} className="input-field" /></div>
//           </div>
//           <div><label className="label-field">Description</label><textarea value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} className="input-field" rows={3} /></div>
//           <div className="flex gap-3 pt-2">
//             <button type="submit" className="btn-primary flex-1">Post Job</button>
//             <button type="button" onClick={() => setShowJobModal(false)} className="btn-secondary flex-1">Cancel</button>
//           </div>
//         </form>
//       </Modal>

//       <Modal isOpen={showCandidateModal} onClose={() => setShowCandidateModal(false)} title="Add Candidate">
//         <form onSubmit={handleAddCandidate} className="space-y-3">
//           <div>
//             <label className="label-field">Job *</label>
//             <select required value={candidateForm.jobId} onChange={(e) => setCandidateForm({ ...candidateForm, jobId: e.target.value })} className="input-field">
//               <option value="">Select job...</option>
//               {jobs.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
//             </select>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Name *</label><input required value={candidateForm.name} onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })} className="input-field" /></div>
//             <div><label className="label-field">Email *</label><input required type="email" value={candidateForm.email} onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })} className="input-field" /></div>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Phone</label><input value={candidateForm.phone} onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })} className="input-field" /></div>
//             <div><label className="label-field">Experience</label><input value={candidateForm.experience} onChange={(e) => setCandidateForm({ ...candidateForm, experience: e.target.value })} className="input-field" placeholder="e.g. 3 years" /></div>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Location</label><input value={candidateForm.location} onChange={(e) => setCandidateForm({ ...candidateForm, location: e.target.value })} className="input-field" /></div>
//             <div><label className="label-field">Expected Salary</label><input value={candidateForm.expectedSalary} onChange={(e) => setCandidateForm({ ...candidateForm, expectedSalary: e.target.value })} className="input-field" /></div>
//           </div>
//           <div><label className="label-field">Skills (comma separated)</label><input value={candidateForm.skills} onChange={(e) => setCandidateForm({ ...candidateForm, skills: e.target.value })} className="input-field" placeholder="e.g. Python, SQL, ML" /></div>
//           <div className="flex gap-3 pt-2">
//             <button type="submit" className="btn-primary flex-1">Add Candidate</button>
//             <button type="button" onClick={() => setShowCandidateModal(false)} className="btn-secondary flex-1">Cancel</button>
//           </div>
//         </form>
//       </Modal>

//       <Modal isOpen={showInterviewModal} onClose={() => setShowInterviewModal(false)} title="Schedule Interview">
//         <form onSubmit={handleScheduleInterview} className="space-y-3">
//           <div><label className="label-field">Date & Time *</label><input required type="datetime-local" value={interviewForm.scheduledAt} onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })} className="input-field" /></div>
//           <div className="grid grid-cols-2 gap-3">
//             <div><label className="label-field">Mode</label>
//               <select value={interviewForm.mode} onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })} className="input-field">
//                 <option value="virtual">Virtual</option>
//                 <option value="in_person">In-person</option>
//               </select>
//             </div>
//             <div><label className="label-field">Round</label><input value={interviewForm.round} onChange={(e) => setInterviewForm({ ...interviewForm, round: e.target.value })} className="input-field" /></div>
//           </div>
//           <div><label className="label-field">Meeting Link / Address</label><input value={interviewForm.location} onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })} className="input-field" /></div>
//           <div className="flex gap-3 pt-2">
//             <button type="submit" className="btn-primary flex-1">Schedule</button>
//             <button type="button" onClick={() => setShowInterviewModal(false)} className="btn-secondary flex-1">Cancel</button>
//           </div>
//         </form>
//       </Modal>
//     </div>
//   );
// };

// export default Recruitment;














import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  UserPlus,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Calendar,
  MapPin,
  DollarSign,
  Mail,
  Phone,
  FileText,
  Download,
  RefreshCw,
  ChevronRight,
  UserCheck,
  UserX,
  Award
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import DataTable, { Column } from '../../components/common/DataTable';

interface Job {
  _id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  salaryRange: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: string;
  postedAt: string;
  applications: number;
  shortlisted: number;
  hired: number;
}

interface Candidate {
  _id: string;
  name: string;
  email: string;
  phone: string;
  jobId: string;
  stage: string;
  appliedAt: string;
  experience: string;
  skills: string[];
  resume: string;
  notes: string;
  status: string;
}

const STAGES = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { id: 'interview', label: 'Interview', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  { id: 'offered', label: 'Offered', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  { id: 'hired', label: 'Hired', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
];

const Recruitment: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'jobs' | 'candidates'>('jobs');
  const [showJobModal, setShowJobModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [showCandidateDetail, setShowCandidateDetail] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    department: 'Engineering',
    location: '',
    employmentType: 'full_time',
    experience: '',
    salaryRange: '',
    description: '',
    requirements: [''],
    benefits: [''],
    status: 'open',
  });
  const [candidateForm, setCandidateForm] = useState({
    name: '',
    email: '',
    phone: '',
    jobId: '',
    experience: '',
    skills: [''],
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, candidatesRes] = await Promise.all([
        api.get('/hr/recruitment/jobs'),
        api.get('/hr/recruitment/candidates'),
      ]);
      setJobs(jobsRes.data.data || []);
      setCandidates(candidatesRes.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch recruitment data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const requirements = jobForm.requirements.filter(r => r.trim());
      const benefits = jobForm.benefits.filter(b => b.trim());
      await api.post('/hr/recruitment/jobs', { ...jobForm, requirements, benefits });
      toast.success('Job posted successfully');
      setShowJobModal(false);
      setJobForm({
        title: '',
        department: 'Engineering',
        location: '',
        employmentType: 'full_time',
        experience: '',
        salaryRange: '',
        description: '',
        requirements: [''],
        benefits: [''],
        status: 'open',
      });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const skills = candidateForm.skills.filter(s => s.trim());
      await api.post('/hr/recruitment/candidates', { ...candidateForm, skills });
      toast.success('Candidate added successfully');
      setShowCandidateModal(false);
      setCandidateForm({
        name: '',
        email: '',
        phone: '',
        jobId: '',
        experience: '',
        skills: [''],
        notes: '',
      });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add candidate');
    } finally {
      setSubmitting(false);
    }
  };

  const updateCandidateStage = async (candidateId: string, stage: string) => {
    try {
      await api.put(`/hr/recruitment/candidates/${candidateId}/stage`, { stage });
      toast.success('Candidate stage updated');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update stage');
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'open': { variant: 'success', label: '🟢 Open' },
      'closed': { variant: 'danger', label: '🔴 Closed' },
      'on_hold': { variant: 'warning', label: '🟡 On Hold' },
    };
    return map[status] || map['open'];
  };

  const getStageBadge = (stage: string) => {
    const map: Record<string, any> = {
      'applied': { variant: 'default', label: '📝 Applied' },
      'shortlisted': { variant: 'info', label: '⭐ Shortlisted' },
      'interview': { variant: 'warning', label: '🎯 Interview' },
      'offered': { variant: 'primary', label: '📄 Offered' },
      'hired': { variant: 'success', label: '✅ Hired' },
      'rejected': { variant: 'danger', label: '❌ Rejected' },
    };
    return map[stage] || map['applied'];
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

  const jobColumns: Column<Job>[] = [
    {
      header: 'Position',
      accessor: (row) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-xs text-gray-500">{row.department}</p>
        </div>
      ),
    },
    {
      header: 'Location',
      accessor: (row) => row.location || '—',
    },
    {
      header: 'Type',
      accessor: (row) => getEmploymentTypeLabel(row.employmentType),
    },
    {
      header: 'Experience',
      accessor: (row) => row.experience || '—',
    },
    {
      header: 'Salary',
      accessor: (row) => row.salaryRange || '—',
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={getStatusBadge(row.status).variant as any}>
          {getStatusBadge(row.status).label}
        </Badge>
      ),
    },
    {
      header: 'Applications',
      accessor: (row) => row.applications || 0,
    },
    {
      header: 'Hired',
      accessor: (row) => row.hired || 0,
    },
    {
      header: 'Posted',
      accessor: (row) => new Date(row.postedAt).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setSelectedJob(row); /* View job details */ }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => { /* Edit job */ }}
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded text-blue-600"
          >
            <Edit size={15} />
          </button>
        </div>
      ),
    },
  ];

  const candidateColumns: Column<Candidate>[] = [
    {
      header: 'Candidate',
      accessor: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      ),
    },
    {
      header: 'Contact',
      accessor: (row) => row.phone || '—',
    },
    {
      header: 'Experience',
      accessor: (row) => row.experience || '—',
    },
    {
      header: 'Skills',
      accessor: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.skills?.slice(0, 3).map((skill, i) => (
            <span key={i} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">
              {skill}
            </span>
          ))}
          {row.skills?.length > 3 && (
            <span className="text-xs text-gray-400">+{row.skills.length - 3}</span>
          )}
        </div>
      ),
    },
    {
      header: 'Stage',
      accessor: (row) => (
        <Badge variant={getStageBadge(row.stage).variant as any}>
          {getStageBadge(row.stage).label}
        </Badge>
      ),
    },
    {
      header: 'Applied',
      accessor: (row) => new Date(row.appliedAt).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setSelectedCandidate(row); setShowCandidateDetail(true); }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                updateCandidateStage(row._id, e.target.value);
                e.target.value = '';
              }
            }}
            className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <option value="">Update Stage</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      ),
    },
  ];

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Briefcase size={24} className="text-primary-600" />
            Recruitment
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage job postings and candidate pipeline
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowJobModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus size={18} /> Post Job
          </button>
          <button
            onClick={() => setShowCandidateModal(true)}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <UserPlus size={18} /> Add Candidate
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            activeTab === 'jobs'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <span className="flex items-center gap-2">
            <Briefcase size={16} /> Jobs ({jobs.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab('candidates')}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            activeTab === 'candidates'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <span className="flex items-center gap-2">
            <Users size={16} /> Candidates ({candidates.length})
          </span>
        </button>
      </div>

      {/* Content */}
      {activeTab === 'jobs' ? (
        <DataTable
          columns={jobColumns}
          data={jobs}
          loading={loading}
          emptyMessage="No jobs posted yet. Post your first job!"
        />
      ) : (
        <DataTable
          columns={candidateColumns}
          data={candidates}
          loading={loading}
          emptyMessage="No candidates added yet."
        />
      )}

      {/* Post Job Modal */}
      <Modal
        isOpen={showJobModal}
        onClose={() => setShowJobModal(false)}
        title="Post New Job"
        size="lg"
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          <div>
            <label className="label-field">Job Title *</label>
            <input
              required
              value={jobForm.title}
              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
              className="input-field"
              placeholder="e.g., Senior Software Engineer"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Department</label>
              <select
                value={jobForm.department}
                onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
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
              <label className="label-field">Location</label>
              <input
                value={jobForm.location}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                className="input-field"
                placeholder="e.g., Bangalore"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Employment Type</label>
              <select
                value={jobForm.employmentType}
                onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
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
              <label className="label-field">Experience</label>
              <input
                value={jobForm.experience}
                onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                className="input-field"
                placeholder="e.g., 3-5 years"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Salary Range</label>
            <input
              value={jobForm.salaryRange}
              onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
              className="input-field"
              placeholder="e.g., ₹10L - ₹15L"
            />
          </div>
          <div>
            <label className="label-field">Description *</label>
            <textarea
              required
              value={jobForm.description}
              onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="Job description..."
            />
          </div>
          <div>
            <label className="label-field">Requirements</label>
            {jobForm.requirements.map((req, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={req}
                  onChange={(e) => {
                    const newReqs = [...jobForm.requirements];
                    newReqs[index] = e.target.value;
                    setJobForm({ ...jobForm, requirements: newReqs });
                  }}
                  className="input-field flex-1"
                  placeholder="Requirement..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newReqs = jobForm.requirements.filter((_, i) => i !== index);
                    setJobForm({ ...jobForm, requirements: newReqs });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setJobForm({ ...jobForm, requirements: [...jobForm.requirements, ''] })}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Add Requirement
            </button>
          </div>
          <div>
            <label className="label-field">Benefits</label>
            {jobForm.benefits.map((benefit, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={benefit}
                  onChange={(e) => {
                    const newBenefits = [...jobForm.benefits];
                    newBenefits[index] = e.target.value;
                    setJobForm({ ...jobForm, benefits: newBenefits });
                  }}
                  className="input-field flex-1"
                  placeholder="Benefit..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newBenefits = jobForm.benefits.filter((_, i) => i !== index);
                    setJobForm({ ...jobForm, benefits: newBenefits });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setJobForm({ ...jobForm, benefits: [...jobForm.benefits, ''] })}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Add Benefit
            </button>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {submitting ? 'Posting...' : 'Post Job'}
          </button>
        </form>
      </Modal>

      {/* Add Candidate Modal */}
      <Modal
        isOpen={showCandidateModal}
        onClose={() => setShowCandidateModal(false)}
        title="Add Candidate"
        size="md"
      >
        <form onSubmit={handleAddCandidate} className="space-y-4">
          <div>
            <label className="label-field">Candidate Name *</label>
            <input
              required
              value={candidateForm.name}
              onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
              className="input-field"
              placeholder="Full name"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Email</label>
              <input
                type="email"
                value={candidateForm.email}
                onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })}
                className="input-field"
                placeholder="Email"
              />
            </div>
            <div>
              <label className="label-field">Phone</label>
              <input
                value={candidateForm.phone}
                onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })}
                className="input-field"
                placeholder="Phone number"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Job</label>
            <select
              value={candidateForm.jobId}
              onChange={(e) => setCandidateForm({ ...candidateForm, jobId: e.target.value })}
              className="input-field"
            >
              <option value="">Select a job...</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title} ({job.department})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Experience</label>
            <input
              value={candidateForm.experience}
              onChange={(e) => setCandidateForm({ ...candidateForm, experience: e.target.value })}
              className="input-field"
              placeholder="e.g., 3 years"
            />
          </div>
          <div>
            <label className="label-field">Skills</label>
            {candidateForm.skills.map((skill, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={skill}
                  onChange={(e) => {
                    const newSkills = [...candidateForm.skills];
                    newSkills[index] = e.target.value;
                    setCandidateForm({ ...candidateForm, skills: newSkills });
                  }}
                  className="input-field flex-1"
                  placeholder="Skill..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newSkills = candidateForm.skills.filter((_, i) => i !== index);
                    setCandidateForm({ ...candidateForm, skills: newSkills });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setCandidateForm({ ...candidateForm, skills: [...candidateForm.skills, ''] })}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Add Skill
            </button>
          </div>
          <div>
            <label className="label-field">Notes</label>
            <textarea
              value={candidateForm.notes}
              onChange={(e) => setCandidateForm({ ...candidateForm, notes: e.target.value })}
              className="input-field"
              rows={2}
              placeholder="Additional notes..."
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {submitting ? 'Adding...' : 'Add Candidate'}
          </button>
        </form>
      </Modal>

      {/* Candidate Detail Modal */}
      <Modal
        isOpen={showCandidateDetail}
        onClose={() => { setShowCandidateDetail(false); setSelectedCandidate(null); }}
        title="Candidate Details"
        size="lg"
      >
        {selectedCandidate && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-medium text-lg">{selectedCandidate.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Stage</p>
                <Badge variant={getStageBadge(selectedCandidate.stage).variant as any}>
                  {getStageBadge(selectedCandidate.stage).label}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p>{selectedCandidate.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p>{selectedCandidate.phone || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Experience</p>
                <p>{selectedCandidate.experience || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Applied</p>
                <p>{new Date(selectedCandidate.appliedAt).toLocaleDateString()}</p>
              </div>
            </div>

            {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill, i) => (
                    <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedCandidate.notes && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Notes</p>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-sm">
                  {selectedCandidate.notes}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    updateCandidateStage(selectedCandidate._id, e.target.value);
                    setShowCandidateDetail(false);
                    setSelectedCandidate(null);
                  }
                }}
                className="flex-1 input-field"
              >
                <option value="">Update Stage...</option>
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <button
                onClick={() => { setShowCandidateDetail(false); setSelectedCandidate(null); }}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Recruitment;