export interface EmployeeUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  status?: string;
}

export interface Salary {
  basic?: number;
  hra?: number;
  da?: number;
  specialAllowance?: number;
  pf?: number;
  esi?: number;
  tds?: number;
  grossSalary?: number;
  netSalary?: number;
  ctc?: number;
}

export interface LeaveBalance {
  casual: number;
  sick: number;
  earned: number;
  maternity: number;
  paternity: number;
}

export interface Employee {
  _id: string;
  userId: EmployeeUser | null;
  employeeId: string;
  department?: string;
  designation?: string;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'intern' | 'consultant';
  joiningDate?: string;
  reportingManager?: { _id: string; firstName: string; lastName: string };
  branch?: string;
  salary?: Salary;
  leaveBalance: LeaveBalance;
  status: 'active' | 'on_leave' | 'resigned' | 'terminated' | 'on_notice';
  createdAt: string;
}

export interface Department {
  _id: string;
  name: string;
  code?: string;
  description?: string;
  head?: { _id: string; firstName: string; lastName: string };
  status: 'active' | 'inactive';
  employeeCount: number;
}

export interface AttendanceRecord {
  _id: string;
  employeeId: { _id: string; employeeId: string; department?: string; userId: EmployeeUser | null };
  date: string;
  checkIn?: string;
  checkOut?: string;
  workingHours: number;
  status: 'present' | 'absent' | 'half_day' | 'late' | 'work_from_home' | 'on_leave';
  remarks?: string;
}

export type LeaveType = 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'loss_of_pay';

export interface LeaveRequest {
  _id: string;
  employeeId: { _id: string; employeeId: string; leaveBalance?: LeaveBalance; userId: EmployeeUser | null };
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approvedBy?: { firstName: string; lastName: string };
  rejectionReason?: string;
  createdAt: string;
}

export interface PayrollRecord {
  _id: string;
  employeeId: { _id: string; employeeId: string; department?: string; userId: EmployeeUser | null };
  month: number;
  year: number;
  basic: number;
  hra: number;
  da: number;
  specialAllowance: number;
  bonus: number;
  grossSalary: number;
  pf: number;
  esi: number;
  professionalTax: number;
  otherDeductions: number;
  totalDeductions: number;
  netSalary: number;
  status: 'draft' | 'generated' | 'paid';
}

export interface HrDashboardStats {
  cards: {
    totalEmployees: number;
    activeEmployees: number;
    presentToday: number;
    absentToday: number;
    onLeaveToday: number;
    pendingLeaveRequests: number;
    newEmployeesThisMonth: number;
    interviewsToday: number;
  };
  payrollSummary: { totalNet: number; totalGross: number; count: number };
  charts: {
    employeeGrowth: { month: string; count: number }[];
    departmentDistribution: { department: string; count: number }[];
    attendanceTrend: { _id: string; present: number; absent: number }[];
  };
  recentLeaveRequests: LeaveRequest[];
}

export interface EmployeeDocument {
  _id: string;
  employeeId: {
    _id: string;
    employeeId: string;
    department?: string;
    designation?: string;
    userId?: { firstName: string; lastName: string } | null;
  } | null;
  name: string;
  type: 'id_proof' | 'address_proof' | 'resume' | 'offer_letter' | 'contract' | 'education_certificate' | 'experience_letter' | 'pan_card' | 'bank_proof' | 'other';
  fileUrl: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  verified: boolean;
  verifiedAt?: string;
  createdAt: string;
}

export interface Paginated<T> {
  success: boolean;
  data: T[];
  pagination: { total: number; page: number; limit: number; pages: number };
}

export interface OnboardingTask {
  _id: string;
  title: string;
  description?: string;
  category: 'documentation' | 'it_setup' | 'hr' | 'training' | 'compliance' | 'other';
  status: 'pending' | 'completed';
  dueDate?: string;
  completedAt?: string;
}

export interface OnboardingRecord {
  _id: string;
  employeeId: {
    _id: string;
    employeeId: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    userId?: { firstName: string; lastName: string; email?: string } | null;
  } | null;
  startDate: string;
  status: 'in_progress' | 'completed' | 'on_hold';
  tasks: OnboardingTask[];
  progress: number;
  notes?: string;
  createdAt: string;
}

export interface OnboardingTask {
  _id: string;
  title: string;
  description?: string;
  category: 'documentation' | 'it_setup' | 'hr' | 'training' | 'compliance' | 'other';
  status: 'pending' | 'completed';
  dueDate?: string;
  completedAt?: string;
}

export interface OnboardingRecord {
  _id: string;
  employeeId: {
    _id: string;
    employeeId: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    userId?: { firstName: string; lastName: string; email?: string } | null;
  } | null;
  startDate: string;
  status: 'in_progress' | 'completed' | 'on_hold';
  tasks: OnboardingTask[];
  progress: number;
  notes?: string;
  createdAt: string;
}

export interface PerformanceGoal {
  _id: string;
  title: string;
  description?: string;
  weight: number;
  status: 'pending' | 'in_progress' | 'completed' | 'missed';
  rating?: number;
}

export interface PerformanceReview {
  _id: string;
  employeeId: {
    _id: string;
    employeeId: string;
    department?: string;
    designation?: string;
    userId?: { firstName: string; lastName: string } | null;
  } | null;
  reviewCycle: string;
  reviewDate: string;
  goals: PerformanceGoal[];
  overallRating?: number;
  strengths?: string;
  improvements?: string;
  reviewerComments?: string;
  reviewerId?: { firstName: string; lastName: string } | null;
  status: 'draft' | 'submitted' | 'completed';
  createdAt: string;
}

export interface ReportSummary {
  totalEmployees: number;
  attendanceBreakdown: { _id: string; count: number }[];
  leaveBreakdown: { _id: string; count: number; totalDays: number }[];
  payrollSummary: { totalNet: number; totalGross: number; count: number };
  departmentBreakdown: { department: string; count: number }[];
}
export interface HrNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  status: string;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  createdAt: string;
  sentAt?: string;
}
export interface HrSetting {
  _id: string;
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  category: string;
  description?: string;
}

export interface Job {
  _id: string;
  title: string;
  department?: string;
  location?: string;
  type: string;
  experienceRequired?: string;
  salaryRangeMin?: number;
  salaryRangeMax?: number;
  description?: string;
  requirements?: string[];
  status: 'active' | 'on_hold' | 'closed';
  postedDate: string;
  applicantsCount: number;
}

export interface Candidate {
  _id: string;
  jobId: { _id: string; title: string; department?: string } | string;
  name: string;
  email: string;
  phone?: string;
  stage: 'Applied' | 'Screening' | 'Interview' | 'Technical Test' | 'Offer' | 'Hired' | 'Rejected';
  appliedDate: string;
  experience?: string;
  location?: string;
  expectedSalary?: string;
  skills: string[];
  rating: number;
  notes?: string;
  rejectionReason?: string;
}

export interface InterviewSchedule {
  _id: string;
  candidateId: { _id: string; name: string; email?: string } | string;
  jobId?: { _id: string; title: string } | string;
  scheduledAt: string;
  mode: 'virtual' | 'in_person';
  location?: string;
  interviewerId?: { firstName: string; lastName: string } | null;
  round: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  feedback?: string;
  feedbackRating?: number;
}