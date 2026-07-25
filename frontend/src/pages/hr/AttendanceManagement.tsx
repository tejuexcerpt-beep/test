// // import React, { useEffect, useState } from 'react';
// // import {
// //   Calendar as CalendarIcon,
// //   CheckCircle,
// //   XCircle,
// //   Clock,
// //   Users,
// //   Search,
// //   Filter,
// //   Download,
// //   RefreshCw,
// //   ChevronLeft,
// //   ChevronRight,
// //   UserCheck,
// //   UserX,
// //   CalendarDays,
// //   AlertCircle
// // } from 'lucide-react';
// // import toast from 'react-hot-toast';
// // import api from '../../api/axios';
// // import Badge from '../../components/common/Badge';
// // import Loader from '../../components/common/Loader';
// // import StatCard from '../../components/common/StatCard';
// // import Modal from '../../components/common/Modal';

// // interface Attendance {
// //   _id: string;
// //   userId: {
// //     _id: string;
// //     firstName: string;
// //     lastName: string;
// //     email: string;
// //   };
// //   date: string;
// //   checkIn: string;
// //   checkOut: string;
// //   status: string;
// //   overtime: number;
// //   lateArrival: number;
// //   earlyDeparture: number;
// //   notes: string;
// // }

// // interface AttendanceStats {
// //   present: number;
// //   absent: number;
// //   halfDay: number;
// //   leave: number;
// //   holiday: number;
// //   total: number;
// // }

// // const AttendanceManagement: React.FC = () => {
// //   const [attendances, setAttendances] = useState<Attendance[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [currentMonth, setCurrentMonth] = useState(new Date());
// //   const [selectedDate, setSelectedDate] = useState(new Date());
// //   const [showMarkModal, setShowMarkModal] = useState(false);
// //   const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
// //   const [stats, setStats] = useState<AttendanceStats | null>(null);
// //   const [employees, setEmployees] = useState<any[]>([]);
// //   const [loadingEmployees, setLoadingEmployees] = useState(false);

// //   const fetchAttendance = async () => {
// //     setLoading(true);
// //     try {
// //       const year = currentMonth.getFullYear();
// //       const month = currentMonth.getMonth() + 1;
// //       const res = await api.get('/hr/attendance', {
// //         params: { year, month }
// //       });
// //       setAttendances(res.data.data || []);
// //       setStats(res.data.stats || null);
// //     } catch (err) {
// //       toast.error('Failed to fetch attendance');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchEmployees = async () => {
// //     setLoadingEmployees(true);
// //     try {
// //       const res = await api.get('/hr/employees', { params: { limit: 100 } });
// //       setEmployees(res.data.data || []);
// //     } catch (err) {
// //       toast.error('Failed to fetch employees');
// //     } finally {
// //       setLoadingEmployees(false);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchAttendance();
// //   }, [currentMonth]);

// //   const changeMonth = (offset: number) => {
// //     const newDate = new Date(currentMonth);
// //     newDate.setMonth(newDate.getMonth() + offset);
// //     setCurrentMonth(newDate);
// //   };

// //   const getStatusBadge = (status: string) => {
// //     const map: Record<string, any> = {
// //       'present': { variant: 'success', label: '✅ Present' },
// //       'absent': { variant: 'danger', label: '❌ Absent' },
// //       'half_day': { variant: 'warning', label: '⏳ Half Day' },
// //       'leave': { variant: 'info', label: '📅 Leave' },
// //       'holiday': { variant: 'primary', label: '🎉 Holiday' },
// //       'week_off': { variant: 'default', label: '📆 Week Off' },
// //     };
// //     return map[status] || map['absent'];
// //   };

// //   const getStatusIcon = (status: string) => {
// //     const map: Record<string, any> = {
// //       'present': <CheckCircle size={14} className="text-green-500" />,
// //       'absent': <XCircle size={14} className="text-red-500" />,
// //       'half_day': <Clock size={14} className="text-yellow-500" />,
// //       'leave': <CalendarDays size={14} className="text-blue-500" />,
// //       'holiday': <CalendarIcon size={14} className="text-purple-500" />,
// //       'week_off': <CalendarDays size={14} className="text-gray-400" />,
// //     };
// //     return map[status] || map['absent'];
// //   };

// //   // Get days in month
// //   const getDaysInMonth = (date: Date) => {
// //     const year = date.getFullYear();
// //     const month = date.getMonth();
// //     const daysInMonth = new Date(year, month + 1, 0).getDate();
// //     const firstDay = new Date(year, month, 1).getDay();
// //     return { daysInMonth, firstDay };
// //   };

// //   const { daysInMonth, firstDay } = getDaysInMonth(currentMonth);

// //   // Get attendance for a specific day
// //   const getAttendanceForDay = (day: number) => {
// //     const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
// //     const dateStr = date.toISOString().split('T')[0];
// //     return attendances.find(a => a.date.split('T')[0] === dateStr);
// //   };

// //   // Get attendance percentage
// //   const getAttendancePercentage = () => {
// //     if (!stats) return 0;
// //     const total = stats.present + stats.absent + stats.halfDay;
// //     return total > 0 ? Math.round((stats.present / total) * 100) : 0;
// //   };

// //   return (
// //     <div className="space-y-6">
// //       {/* Header */}
// //       <div className="flex items-center justify-between flex-wrap gap-3">
// //         <div>
// //           <h1 className="text-2xl font-bold flex items-center gap-2">
// //             <CalendarIcon size={24} className="text-primary-600" />
// //             Attendance Management
// //           </h1>
// //           <p className="text-gray-500 dark:text-gray-400 text-sm">
// //             Track employee attendance and manage attendance records
// //           </p>
// //         </div>
// //         <button
// //           onClick={() => { setShowMarkModal(true); fetchEmployees(); }}
// //           className="btn-primary inline-flex items-center gap-2"
// //         >
// //           <UserCheck size={18} /> Mark Attendance
// //         </button>
// //       </div>

// //       {/* Stats Cards */}
// //       {stats && (
// //         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
// //           <StatCard label="Present" value={stats.present} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
// //           <StatCard label="Absent" value={stats.absent} icon={UserX} color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
// //           <StatCard label="Half Day" value={stats.halfDay} icon={Clock} color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" />
// //           <StatCard label="Leave" value={stats.leave} icon={CalendarDays} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
// //           <StatCard label="Holiday" value={stats.holiday} icon={CalendarIcon} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
// //           <StatCard label="Attendance %" value={`${getAttendancePercentage()}%`} icon={CheckCircle} color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400" />
// //         </div>
// //       )}

// //       {/* Calendar */}
// //       <div className="card p-4">
// //         <div className="flex items-center justify-between mb-4">
// //           <button
// //             onClick={() => changeMonth(-1)}
// //             className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
// //           >
// //             <ChevronLeft size={20} />
// //           </button>
// //           <h3 className="font-semibold text-lg">
// //             {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
// //           </h3>
// //           <button
// //             onClick={() => changeMonth(1)}
// //             className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
// //           >
// //             <ChevronRight size={20} />
// //           </button>
// //         </div>

// //         <div className="grid grid-cols-7 gap-1">
// //           {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
// //             <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
// //               {day}
// //             </div>
// //           ))}
// //           {Array.from({ length: firstDay }).map((_, i) => (
// //             <div key={`empty-${i}`} className="h-16" />
// //           ))}
// //           {Array.from({ length: daysInMonth }).map((_, i) => {
// //             const day = i + 1;
// //             const attendance = getAttendanceForDay(day);
// //             const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
// //             const isWeekend = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 0 || 
// //                               new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 6;

// //             return (
// //               <div
// //                 key={day}
// //                 className={`h-16 rounded-lg p-1 border ${
// //                   isToday ? 'border-primary-600 ring-2 ring-primary-600 ring-offset-2' : ''
// //                 } ${
// //                   isWeekend ? 'bg-gray-50 dark:bg-gray-800/50' : ''
// //                 }`}
// //               >
// //                 <div className="flex items-center justify-between">
// //                   <span className={`text-sm ${isToday ? 'font-bold text-primary-600' : ''}`}>
// //                     {day}
// //                   </span>
// //                   {attendance && (
// //                     <span className="text-xs">
// //                       {getStatusIcon(attendance.status)}
// //                     </span>
// //                   )}
// //                 </div>
// //                 {attendance && (
// //                   <div className="text-[10px] text-gray-500 truncate">
// //                     {attendance.userId?.firstName?.slice(0, 1)}...
// //                   </div>
// //                 )}
// //               </div>
// //             );
// //           })}
// //         </div>
// //       </div>

// //       {/* Legend */}
// //       <div className="card p-4">
// //         <h4 className="text-sm font-medium mb-3">Legend</h4>
// //         <div className="flex flex-wrap gap-4 text-xs">
// //           {['present', 'absent', 'half_day', 'leave', 'holiday', 'week_off'].map((status) => {
// //             const info = getStatusBadge(status);
// //             return (
// //               <div key={status} className="flex items-center gap-1.5">
// //                 {getStatusIcon(status)}
// //                 <span>{info.label}</span>
// //               </div>
// //             );
// //           })}
// //         </div>
// //       </div>

// //       {/* Mark Attendance Modal */}
// //       <Modal
// //         isOpen={showMarkModal}
// //         onClose={() => setShowMarkModal(false)}
// //         title="Mark Attendance"
// //         size="md"
// //       >
// //         <form className="space-y-4">
// //           <div>
// //             <label className="label-field">Select Employee *</label>
// //             <select
// //               required
// //               className="input-field"
// //               value={selectedEmployee || ''}
// //               onChange={(e) => setSelectedEmployee(e.target.value)}
// //             >
// //               <option value="">Select employee...</option>
// //               {loadingEmployees ? (
// //                 <option disabled>Loading...</option>
// //               ) : employees.map((emp: any) => (
// //                 <option key={emp._id} value={emp._id}>
// //                   {emp.userId?.firstName} {emp.userId?.lastName} ({emp.employeeId})
// //                 </option>
// //               ))}
// //             </select>
// //           </div>
// //           <div>
// //             <label className="label-field">Date</label>
// //             <input
// //               type="date"
// //               className="input-field"
// //               defaultValue={new Date().toISOString().split('T')[0]}
// //             />
// //           </div>
// //           <div>
// //             <label className="label-field">Status *</label>
// //             <select
// //               required
// //               className="input-field"
// //             >
// //               <option value="present">Present</option>
// //               <option value="absent">Absent</option>
// //               <option value="half_day">Half Day</option>
// //               <option value="leave">Leave</option>
// //             </select>
// //           </div>
// //           <div>
// //             <label className="label-field">Notes</label>
// //             <textarea
// //               className="input-field"
// //               rows={2}
// //               placeholder="Any additional notes..."
// //             />
// //           </div>
// //           <button type="submit" className="btn-primary w-full">
// //             Mark Attendance
// //           </button>
// //         </form>
// //       </Modal>
// //     </div>
// //   );
// // };

// // export default AttendanceManagement;


// import React, { useEffect, useState } from 'react';
// import {
//   Calendar as CalendarIcon,
//   CheckCircle,
//   XCircle,
//   Clock,
//   Users,
//   Search,
//   Filter,
//   Download,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   UserCheck,
//   UserX,
//   CalendarDays,
//   AlertCircle
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import api from '../../api/axios';
// import Badge from '../../components/common/Badge';
// import Loader from '../../components/common/Loader';
// import StatCard from '../../components/common/StatCard';
// import Modal from '../../components/common/Modal';

// interface Attendance {
//   _id: string;
//   userId: {
//     _id: string;
//     firstName: string;
//     lastName: string;
//     email: string;
//   };
//   date: string;
//   checkIn: string;
//   checkOut: string;
//   status: string;
//   overtime: number;
//   lateArrival: number;
//   earlyDeparture: number;
//   notes: string;
// }

// interface AttendanceStats {
//   present: number;
//   absent: number;
//   halfDay: number;
//   leave: number;
//   holiday: number;
//   total: number;
// }

// const AttendanceManagement: React.FC = () => {
//   const [attendances, setAttendances] = useState<Attendance[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [currentMonth, setCurrentMonth] = useState(new Date());
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [showMarkModal, setShowMarkModal] = useState(false);
//   const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
//   const [stats, setStats] = useState<AttendanceStats | null>(null);
//   const [employees, setEmployees] = useState<any[]>([]);
//   const [loadingEmployees, setLoadingEmployees] = useState(false);

//   // Form state for the Mark Attendance modal (previously missing entirely)
//   const [attendanceForm, setAttendanceForm] = useState({
//     date: new Date().toISOString().split('T')[0],
//     status: 'present',
//     notes: '',
//   });
//   const [submittingAttendance, setSubmittingAttendance] = useState(false);

//   const fetchAttendance = async () => {
//     setLoading(true);
//     try {
//       const year = currentMonth.getFullYear();
//       const month = currentMonth.getMonth() + 1;
//       const res = await api.get('/hr/attendance', {
//         params: { year, month }
//       });
//       setAttendances(res.data.data || []);
//       setStats(res.data.stats || null);
//     } catch (err) {
//       toast.error('Failed to fetch attendance');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchEmployees = async () => {
//     setLoadingEmployees(true);
//     try {
//       const res = await api.get('/hr/employees', { params: { limit: 100 } });
//       setEmployees(res.data.data || []);
//     } catch (err) {
//       toast.error('Failed to fetch employees');
//     } finally {
//       setLoadingEmployees(false);
//     }
//   };

//   useEffect(() => {
//     fetchAttendance();
//   }, [currentMonth]);

//   const changeMonth = (offset: number) => {
//     const newDate = new Date(currentMonth);
//     newDate.setMonth(newDate.getMonth() + offset);
//     setCurrentMonth(newDate);
//   };

//   const resetAttendanceForm = () => {
//     setSelectedEmployee(null);
//     setAttendanceForm({
//       date: new Date().toISOString().split('T')[0],
//       status: 'present',
//       notes: '',
//     });
//   };

//   // This was completely missing before — the form had no onSubmit handler,
//   // so clicking "Mark Attendance" triggered a native browser form submission
//   // (full page reload) instead of calling the API.
//   const handleMarkAttendance = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!selectedEmployee) {
//       toast.error('Please select an employee');
//       return;
//     }

//     const emp = employees.find((item: any) => item._id === selectedEmployee);
//     if (!emp?.userId?._id) {
//       toast.error('Could not resolve the selected employee. Please try again.');
//       return;
//     }

//     setSubmittingAttendance(true);
//     try {
//       await api.post('/hr/attendance', {
//         userId: emp.userId._id,
//         date: attendanceForm.date,
//         status: attendanceForm.status,
//         notes: attendanceForm.notes,
//       });
//       toast.success('Attendance marked successfully');
//       setShowMarkModal(false);
//       resetAttendanceForm();
//       fetchAttendance(); // refresh calendar + stats in place, no reload
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to mark attendance');
//     } finally {
//       setSubmittingAttendance(false);
//     }
//   };

//   const getStatusBadge = (status: string) => {
//     const map: Record<string, any> = {
//       'present': { variant: 'success', label: '✅ Present' },
//       'absent': { variant: 'danger', label: '❌ Absent' },
//       'half_day': { variant: 'warning', label: '⏳ Half Day' },
//       'leave': { variant: 'info', label: '📅 Leave' },
//       'holiday': { variant: 'primary', label: '🎉 Holiday' },
//       'week_off': { variant: 'default', label: '📆 Week Off' },
//     };
//     return map[status] || map['absent'];
//   };

//   const getStatusIcon = (status: string) => {
//     const map: Record<string, any> = {
//       'present': <CheckCircle size={14} className="text-green-500" />,
//       'absent': <XCircle size={14} className="text-red-500" />,
//       'half_day': <Clock size={14} className="text-yellow-500" />,
//       'leave': <CalendarDays size={14} className="text-blue-500" />,
//       'holiday': <CalendarIcon size={14} className="text-purple-500" />,
//       'week_off': <CalendarDays size={14} className="text-gray-400" />,
//     };
//     return map[status] || map['absent'];
//   };

//   // Get days in month
//   const getDaysInMonth = (date: Date) => {
//     const year = date.getFullYear();
//     const month = date.getMonth();
//     const daysInMonth = new Date(year, month + 1, 0).getDate();
//     const firstDay = new Date(year, month, 1).getDay();
//     return { daysInMonth, firstDay };
//   };

//   const { daysInMonth, firstDay } = getDaysInMonth(currentMonth);

//   // Get attendance for a specific day
//   const getAttendanceForDay = (day: number) => {
//     const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
//     const dateStr = date.toISOString().split('T')[0];
//     return attendances.find(a => a.date.split('T')[0] === dateStr);
//   };

//   // Get attendance percentage
//   const getAttendancePercentage = () => {
//     if (!stats) return 0;
//     const total = stats.present + stats.absent + stats.halfDay;
//     return total > 0 ? Math.round((stats.present / total) * 100) : 0;
//   };

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between flex-wrap gap-3">
//         <div>
//           <h1 className="text-2xl font-bold flex items-center gap-2">
//             <CalendarIcon size={24} className="text-primary-600" />
//             Attendance Management
//           </h1>
//           <p className="text-gray-500 dark:text-gray-400 text-sm">
//             Track employee attendance and manage attendance records
//           </p>
//         </div>
//         <button
//           onClick={() => { setShowMarkModal(true); fetchEmployees(); }}
//           className="btn-primary inline-flex items-center gap-2"
//         >
//           <UserCheck size={18} /> Mark Attendance
//         </button>
//       </div>

//       {/* Stats Cards */}
//       {stats && (
//         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
//           <StatCard label="Present" value={stats.present} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
//           <StatCard label="Absent" value={stats.absent} icon={UserX} color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
//           <StatCard label="Half Day" value={stats.halfDay} icon={Clock} color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" />
//           <StatCard label="Leave" value={stats.leave} icon={CalendarDays} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
//           <StatCard label="Holiday" value={stats.holiday} icon={CalendarIcon} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
//           <StatCard label="Attendance %" value={`${getAttendancePercentage()}%`} icon={CheckCircle} color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400" />
//         </div>
//       )}

//       {/* Calendar */}
//       <div className="card p-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={() => changeMonth(-1)}
//             className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
//           >
//             <ChevronLeft size={20} />
//           </button>
//           <h3 className="font-semibold text-lg">
//             {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
//           </h3>
//           <button
//             onClick={() => changeMonth(1)}
//             className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
//           >
//             <ChevronRight size={20} />
//           </button>
//         </div>

//         {loading ? (
//           <Loader size={40} />
//         ) : (
//           <div className="grid grid-cols-7 gap-1">
//             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
//               <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
//                 {day}
//               </div>
//             ))}
//             {Array.from({ length: firstDay }).map((_, i) => (
//               <div key={`empty-${i}`} className="h-16" />
//             ))}
//             {Array.from({ length: daysInMonth }).map((_, i) => {
//               const day = i + 1;
//               const attendance = getAttendanceForDay(day);
//               const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
//               const isWeekend = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 0 ||
//                                 new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 6;

//               return (
//                 <div
//                   key={day}
//                   className={`h-16 rounded-lg p-1 border ${
//                     isToday ? 'border-primary-600 ring-2 ring-primary-600 ring-offset-2' : ''
//                   } ${
//                     isWeekend ? 'bg-gray-50 dark:bg-gray-800/50' : ''
//                   }`}
//                 >
//                   <div className="flex items-center justify-between">
//                     <span className={`text-sm ${isToday ? 'font-bold text-primary-600' : ''}`}>
//                       {day}
//                     </span>
//                     {attendance && (
//                       <span className="text-xs">
//                         {getStatusIcon(attendance.status)}
//                       </span>
//                     )}
//                   </div>
//                   {attendance && (
//                     <div className="text-[10px] text-gray-500 truncate">
//                       {attendance.userId?.firstName?.slice(0, 1)}...
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       {/* Legend */}
//       <div className="card p-4">
//         <h4 className="text-sm font-medium mb-3">Legend</h4>
//         <div className="flex flex-wrap gap-4 text-xs">
//           {['present', 'absent', 'half_day', 'leave', 'holiday', 'week_off'].map((status) => {
//             const info = getStatusBadge(status);
//             return (
//               <div key={status} className="flex items-center gap-1.5">
//                 {getStatusIcon(status)}
//                 <span>{info.label}</span>
//               </div>
//             );
//           })}
//         </div>
//       </div>

//       {/* Mark Attendance Modal */}
//       <Modal
//         isOpen={showMarkModal}
//         onClose={() => { setShowMarkModal(false); resetAttendanceForm(); }}
//         title="Mark Attendance"
//         size="md"
//       >
//         <form className="space-y-4" onSubmit={handleMarkAttendance}>
//           <div>
//             <label className="label-field">Select Employee *</label>
//             <select
//               required
//               className="input-field"
//               value={selectedEmployee || ''}
//               onChange={(e) => setSelectedEmployee(e.target.value)}
//             >
//               <option value="">Select employee...</option>
//               {loadingEmployees ? (
//                 <option disabled>Loading...</option>
//               ) : employees.map((emp: any) => (
//                 <option key={emp._id} value={emp._id}>
//                   {emp.userId?.firstName} {emp.userId?.lastName} ({emp.employeeId})
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div>
//             <label className="label-field">Date</label>
//             <input
//               type="date"
//               className="input-field"
//               value={attendanceForm.date}
//               onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
//             />
//           </div>
//           <div>
//             <label className="label-field">Status *</label>
//             <select
//               required
//               className="input-field"
//               value={attendanceForm.status}
//               onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
//             >
//               <option value="present">Present</option>
//               <option value="absent">Absent</option>
//               <option value="half_day">Half Day</option>
//               <option value="leave">Leave</option>
//             </select>
//           </div>
//           <div>
//             <label className="label-field">Notes</label>
//             <textarea
//               className="input-field"
//               rows={2}
//               placeholder="Any additional notes..."
//               value={attendanceForm.notes}
//               onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
//             />
//           </div>
//           <button
//             type="submit"
//             disabled={submittingAttendance}
//             className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {submittingAttendance ? 'Marking...' : 'Mark Attendance'}
//           </button>
//         </form>
//       </Modal>
//     </div>
//   );
// };

// export default AttendanceManagement;





/////////////


import React, { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Search,
  Filter,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  CalendarDays,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';

interface Attendance {
  _id: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
  overtime: number;
  lateArrival: number;
  earlyDeparture: number;
  notes: string;
}

interface AttendanceStats {
  present: number;
  absent: number;
  halfDay: number;
  leave: number;
  holiday: number;
  total: number;
}

const AttendanceManagement: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // Form state for the Mark Attendance modal (previously missing entirely)
  const [attendanceForm, setAttendanceForm] = useState({
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    notes: '',
  });
  const [submittingAttendance, setSubmittingAttendance] = useState(false);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth() + 1;
      const res = await api.get('/hr/attendance', {
        params: { year, month }
      });
      setAttendances(res.data.data || []);
      setStats(res.data.stats || null);
    } catch (err) {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const res = await api.get('/hr/employees', { params: { limit: 100 } });
      setEmployees(res.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch employees');
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [currentMonth]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentMonth(newDate);
  };

  const resetAttendanceForm = () => {
    setSelectedEmployee(null);
    setAttendanceForm({
      date: new Date().toISOString().split('T')[0],
      status: 'present',
      notes: '',
    });
  };

  // This was completely missing before — the form had no onSubmit handler,
  // so clicking "Mark Attendance" triggered a native browser form submission
  // (full page reload) instead of calling the API.
  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmployee) {
      toast.error('Please select an employee');
      return;
    }

    const emp = employees.find((item: any) => item._id === selectedEmployee);
    if (!emp?.userId?._id) {
      toast.error('Could not resolve the selected employee. Please try again.');
      return;
    }

    setSubmittingAttendance(true);
    try {
      await api.post('/hr/attendance', {
        userId: emp.userId._id,
        date: attendanceForm.date,
        status: attendanceForm.status,
        notes: attendanceForm.notes,
      });
      toast.success('Attendance marked successfully');
      setShowMarkModal(false);
      resetAttendanceForm();
      fetchAttendance(); // refresh calendar + stats in place, no reload
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setSubmittingAttendance(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'present': { variant: 'success', label: '✅ Present' },
      'absent': { variant: 'danger', label: '❌ Absent' },
      'half_day': { variant: 'warning', label: '⏳ Half Day' },
      'leave': { variant: 'info', label: '📅 Leave' },
      'holiday': { variant: 'primary', label: '🎉 Holiday' },
      'week_off': { variant: 'default', label: '📆 Week Off' },
    };
    return map[status] || map['absent'];
  };

  const getStatusIcon = (status: string) => {
    const map: Record<string, any> = {
      'present': <CheckCircle size={14} className="text-green-500" />,
      'absent': <XCircle size={14} className="text-red-500" />,
      'half_day': <Clock size={14} className="text-yellow-500" />,
      'leave': <CalendarDays size={14} className="text-blue-500" />,
      'holiday': <CalendarIcon size={14} className="text-purple-500" />,
      'week_off': <CalendarDays size={14} className="text-gray-400" />,
    };
    return map[status] || map['absent'];
  };

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { daysInMonth, firstDay };
  };

  const { daysInMonth, firstDay } = getDaysInMonth(currentMonth);

  // Get attendance for a specific day
  const getAttendanceForDay = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    return attendances.find(a => a.date.split('T')[0] === dateStr);
  };

  // Get attendance percentage
  const getAttendancePercentage = () => {
    if (!stats) return 0;
    const total = stats.present + stats.absent + stats.halfDay;
    return total > 0 ? Math.round((stats.present / total) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon size={24} className="text-primary-600" />
            Attendance Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track employee attendance and manage attendance records
          </p>
        </div>
        <button
          onClick={() => { setShowMarkModal(true); fetchEmployees(); }}
          className="btn-primary inline-flex items-center gap-2"
        >
          <UserCheck size={18} /> Mark Attendance
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Present" value={stats.present} icon={UserCheck} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
          <StatCard label="Absent" value={stats.absent} icon={UserX} color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
          <StatCard label="Half Day" value={stats.halfDay} icon={Clock} color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" />
          <StatCard label="Leave" value={stats.leave} icon={CalendarDays} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
          <StatCard label="Holiday" value={stats.holiday} icon={CalendarIcon} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
          <StatCard label="Attendance %" value={`${getAttendancePercentage()}%`} icon={CheckCircle} color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400" />
        </div>
      )}

      {/* Calendar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => changeMonth(-1)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <ChevronLeft size={20} />
          </button>
          <h3 className="font-semibold text-lg">
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h3>
          <button
            onClick={() => changeMonth(1)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {loading ? (
          <Loader size={40} />
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-16" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const attendance = getAttendanceForDay(day);
              const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
              const isWeekend = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 0 ||
                                new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).getDay() === 6;

              return (
                <div
                  key={day}
                  className={`h-16 rounded-lg p-1 border ${
                    isToday ? 'border-primary-600 ring-2 ring-primary-600 ring-offset-2' : ''
                  } ${
                    isWeekend ? 'bg-gray-50 dark:bg-gray-800/50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${isToday ? 'font-bold text-primary-600' : ''}`}>
                      {day}
                    </span>
                    {attendance && (
                      <span className="text-xs">
                        {getStatusIcon(attendance.status)}
                      </span>
                    )}
                  </div>
                  {attendance && (
                    <div className="text-[10px] text-gray-500 truncate">
                      {attendance.userId?.firstName?.slice(0, 1)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="card p-4">
        <h4 className="text-sm font-medium mb-3">Legend</h4>
        <div className="flex flex-wrap gap-4 text-xs">
          {['present', 'absent', 'half_day', 'leave', 'holiday', 'week_off'].map((status) => {
            const info = getStatusBadge(status);
            return (
              <div key={status} className="flex items-center gap-1.5">
                {getStatusIcon(status)}
                <span>{info.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={showMarkModal}
        onClose={() => { setShowMarkModal(false); resetAttendanceForm(); }}
        title="Mark Attendance"
        size="md"
      >
        <form className="space-y-4" onSubmit={handleMarkAttendance}>
          <div>
            <label className="label-field">Select Employee *</label>
            <select
              required
              className="input-field"
              value={selectedEmployee || ''}
              onChange={(e) => setSelectedEmployee(e.target.value)}
            >
              <option value="">Select employee...</option>
              {loadingEmployees ? (
                <option disabled>Loading...</option>
              ) : employees.map((emp: any) => (
                <option key={emp._id} value={emp._id}>
                  {emp.userId?.firstName} {emp.userId?.lastName} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Date</label>
            <input
              type="date"
              className="input-field"
              value={attendanceForm.date}
              onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
            />
          </div>
          <div>
            <label className="label-field">Status *</label>
            <select
              required
              className="input-field"
              value={attendanceForm.status}
              onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
            >
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="half_day">Half Day</option>
              <option value="leave">Leave</option>
            </select>
          </div>
          <div>
            <label className="label-field">Notes</label>
            <textarea
              className="input-field"
              rows={2}
              placeholder="Any additional notes..."
              value={attendanceForm.notes}
              onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
            />
          </div>
          <button
            type="submit"
            disabled={submittingAttendance}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submittingAttendance ? 'Marking...' : 'Mark Attendance'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AttendanceManagement;