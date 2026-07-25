import api from './axios';
import {
  Employee, Department, AttendanceRecord, LeaveRequest, PayrollRecord, HrDashboardStats, EmployeeDocument, 
  OnboardingRecord,  PerformanceReview, ReportSummary, HrNotification, HrSetting
  , InterviewSchedule,Paginated,
} from '../types/hr.ts';

// ---- Dashboard ----
export const getHrDashboard = () => api.get<{ success: boolean; data: HrDashboardStats }>('/hr/dashboard').then((r) => r.data.data);

// ---- Employees ----
export const getEmployees = (params: Record<string, any> = {}) =>
  api.get<Paginated<Employee>>('/hr/employees', { params }).then((r) => r.data);

export const getEmployee = (id: string) =>
  api.get<{ success: boolean; data: Employee }>(`/hr/employees/${id}`).then((r) => r.data.data);

export const createEmployee = (payload: Partial<Employee> & { firstName: string; lastName: string; email: string }) =>
  api.post('/hr/employees', payload).then((r) => r.data);

export const updateEmployee = (id: string, payload: Partial<Employee>) =>
  api.put(`/hr/employees/${id}`, payload).then((r) => r.data);

export const deleteEmployee = (id: string, hard = false) =>
  api.delete(`/hr/employees/${id}`, { params: { hard } }).then((r) => r.data);


// ---- Recruitment: Jobs ----
export const getJobs = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: Job[] }>('/hr/recruitment/jobs', { params }).then((r) => r.data.data);

export const createJob = (payload: Partial<Job>) =>
  api.post('/hr/recruitment/jobs', payload).then((r) => r.data);

export const updateJob = (id: string, payload: Partial<Job>) =>
  api.put(`/hr/recruitment/jobs/${id}`, payload).then((r) => r.data);

export const deleteJob = (id: string) =>
  api.delete(`/hr/recruitment/jobs/${id}`).then((r) => r.data);

// ---- Recruitment: Candidates ----
export const getCandidates = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: Candidate[] }>('/hr/recruitment/candidates', { params }).then((r) => r.data.data);

export const createCandidate = (payload: Partial<Candidate> & { jobId: string; name: string; email: string }) =>
  api.post('/hr/recruitment/candidates', payload).then((r) => r.data);

export const updateCandidateStage = (id: string, stage: string, rejectionReason?: string) =>
  api.put(`/hr/recruitment/candidates/${id}/stage`, { stage, rejectionReason }).then((r) => r.data);

export const deleteCandidate = (id: string) =>
  api.delete(`/hr/recruitment/candidates/${id}`).then((r) => r.data);

// ---- Recruitment: Interviews ----
export const getInterviews = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: InterviewSchedule[] }>('/hr/recruitment/interviews', { params }).then((r) => r.data.data);

export const scheduleInterview = (payload: { candidateId: string; scheduledAt: string; mode?: string; location?: string; round?: string }) =>
  api.post('/hr/recruitment/interviews', payload).then((r) => r.data);

// ---- Departments ----
export const getDepartments = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: Department[] }>('/hr/departments', { params }).then((r) => r.data.data);

export const createDepartment = (payload: Partial<Department>) =>
  api.post('/hr/departments', payload).then((r) => r.data);

export const updateDepartment = (id: string, payload: Partial<Department>) =>
  api.put(`/hr/departments/${id}`, payload).then((r) => r.data);

export const deleteDepartment = (id: string) =>
  api.delete(`/hr/departments/${id}`).then((r) => r.data);

// ---- Attendance ----
export const getAttendance = (params: Record<string, any> = {}) =>
  api.get<Paginated<AttendanceRecord>>('/hr/attendance', { params }).then((r) => r.data);

export const getAttendanceSummary = (params: Record<string, any> = {}) =>
  api.get('/hr/attendance/summary', { params }).then((r) => r.data.data);

export const checkIn = (employeeId: string) =>
  api.post('/hr/attendance/check-in', { employeeId }).then((r) => r.data);

export const checkOut = (employeeId: string) =>
  api.post('/hr/attendance/check-out', { employeeId }).then((r) => r.data);

export const markAttendance = (payload: { employeeId: string; date: string; status: string; remarks?: string }) =>
  api.post('/hr/attendance/mark', payload).then((r) => r.data);

// ---- Leave ----
export const getLeaves = (params: Record<string, any> = {}) =>
  api.get<Paginated<LeaveRequest>>('/hr/leaves', { params }).then((r) => r.data);

export const applyLeave = (payload: { employeeId: string; leaveType: string; startDate: string; endDate: string; reason: string }) =>
  api.post('/hr/leaves', payload).then((r) => r.data);

export const approveLeave = (id: string) =>
  api.put(`/hr/leaves/${id}/approve`).then((r) => r.data);

export const rejectLeave = (id: string, rejectionReason: string) =>
  api.put(`/hr/leaves/${id}/reject`, { rejectionReason }).then((r) => r.data);

export const cancelLeave = (id: string) =>
  api.put(`/hr/leaves/${id}/cancel`).then((r) => r.data);



// ---- Payroll ----
export const getPayrolls = (params: Record<string, any> = {}) =>
  api.get<Paginated<PayrollRecord>>('/hr/payroll', { params }).then((r) => r.data);

export const generatePayroll = (payload: { employeeId: string; month: number; year: number; bonus?: number; otherDeductions?: number }) =>
  api.post('/hr/payroll/generate', payload).then((r) => r.data);

export const markPayrollPaid = (id: string) =>
  api.put(`/hr/payroll/${id}/mark-paid`).then((r) => r.data);

export const downloadPayslip = async (id: string, fileName: string) => {
  const res = await api.get(`/hr/payroll/${id}/payslip`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// ---- Documents ----
export const getDocuments = (params: Record<string, any> = {}) =>
  api.get<Paginated<EmployeeDocument>>('/hr/documents', { params }).then((r) => r.data);

export const uploadDocument = (payload: { employeeId: string; type: string; name: string; file: File }) => {
  const formData = new FormData();
  formData.append('employeeId', payload.employeeId);
  formData.append('type', payload.type);
  formData.append('name', payload.name);
  formData.append('file', payload.file);
  return api.post('/hr/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
};

export const verifyDocument = (id: string) =>
  api.put(`/hr/documents/${id}/verify`).then((r) => r.data);

export const unverifyDocument = (id: string) =>
  api.put(`/hr/documents/${id}/unverify`).then((r) => r.data);

export const deleteDocument = (id: string) =>
  api.delete(`/hr/documents/${id}`).then((r) => r.data);

// ---- Onboarding ----
export const getOnboardings = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: OnboardingRecord[] }>('/hr/onboarding', { params }).then((r) => r.data.data);

export const getEmployeesWithoutOnboarding = () =>
  api.get<{ success: boolean; data: Employee[] }>('/hr/onboarding/employees-without').then((r) => r.data.data);

export const startOnboarding = (payload: { employeeId: string; startDate?: string }) =>
  api.post('/hr/onboarding', payload).then((r) => r.data);

export const updateOnboardingTaskStatus = (onboardingId: string, taskId: string, status: 'pending' | 'completed') =>
  api.put(`/hr/onboarding/${onboardingId}/tasks/${taskId}`, { status }).then((r) => r.data);

export const addOnboardingTask = (onboardingId: string, payload: { title: string; description?: string; category?: string; dueDate?: string }) =>
  api.post(`/hr/onboarding/${onboardingId}/tasks`, payload).then((r) => r.data);

export const deleteOnboarding = (id: string) =>
  api.delete(`/hr/onboarding/${id}`).then((r) => r.data);


// ---- Performance ----
export const getReviews = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: PerformanceReview[] }>('/hr/performance', { params }).then((r) => r.data.data);

export const getReview = (id: string) =>
  api.get<{ success: boolean; data: PerformanceReview }>(`/hr/performance/${id}`).then((r) => r.data.data);

export const createReview = (payload: { employeeId: string; reviewCycle: string; goals?: { title: string; description?: string; weight?: number }[] }) =>
  api.post('/hr/performance', payload).then((r) => r.data);

export const updateReview = (id: string, payload: { overallRating?: number; strengths?: string; improvements?: string; reviewerComments?: string; status?: string }) =>
  api.put(`/hr/performance/${id}`, payload).then((r) => r.data);

export const addGoal = (reviewId: string, payload: { title: string; description?: string; weight?: number }) =>
  api.post(`/hr/performance/${reviewId}/goals`, payload).then((r) => r.data);

export const updateGoal = (reviewId: string, goalId: string, payload: { status?: string; rating?: number }) =>
  api.put(`/hr/performance/${reviewId}/goals/${goalId}`, payload).then((r) => r.data);

export const deleteReview = (id: string) =>
  api.delete(`/hr/performance/${id}`).then((r) => r.data);

// ---- Reports ----
export const getReportSummary = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: ReportSummary }>('/hr/reports/summary', { params }).then((r) => r.data.data);

export const getAttendanceReport = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: AttendanceRecord[] }>('/hr/reports/attendance', { params }).then((r) => r.data.data);

export const getLeaveReport = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: LeaveRequest[] }>('/hr/reports/leave', { params }).then((r) => r.data.data);

export const getPayrollReport = (params: Record<string, any> = {}) =>
  api.get<{ success: boolean; data: PayrollRecord[] }>('/hr/reports/payroll', { params }).then((r) => r.data.data);

export const getReportDepartments = () =>
  api.get<{ success: boolean; data: string[] }>('/hr/reports/departments').then((r) => r.data.data);
// ---- HR Notifications ----
export const getSentNotifications = () =>
  api.get<{ success: boolean; data: HrNotification[] }>('/hr/notifications').then((r) => r.data.data);

export const getNotificationTargetEmployees = () =>
  api.get<{ success: boolean; data: Employee[] }>('/hr/notifications/employees').then((r) => r.data.data);

export const sendHrNotification = (payload: { title: string; message: string; type?: string; link?: string; targetEmployeeIds: string[] | 'all' }) =>
  api.post('/hr/notifications', payload).then((r) => r.data);

export const deleteHrNotification = (id: string) =>
  api.delete(`/hr/notifications/${id}`).then((r) => r.data);

// ---- HR Settings ----
export const getHrSettings = () =>
  api.get<{ success: boolean; data: HrSetting[] }>('/hr/settings').then((r) => r.data.data);

export const updateHrSetting = (key: string, value: any) =>
  api.put(`/hr/settings/${key}`, { value }).then((r) => r.data);

export const bulkUpdateHrSettings = (settings: { key: string; value: any }[]) =>
  api.put('/hr/settings', { settings }).then((r) => r.data.data as HrSetting[]);