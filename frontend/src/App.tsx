import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from './store';
import { setTheme } from './store/slices/themeSlice';
import TelecallerPerformace from './pages/admin/AdminDashboard';
import PartnerCourseWizard from './pages/partner/PartnerCourseWizard';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LandingPage from './pages/LandingPage';
import CertificateVerifyPage from './pages/CertificateVerifyPage';
import ProtectedRoute from './components/common/ProtectedRoute';

import AdminLayout from './components/layout/AdminLayout';
import StudentLayout from './components/layout/StudentLayout';
import HrLayout from './components/layout/HrLayout';
import TelecallerLayout from './components/layout/TelecallerLayout';
import CrmLayout from './components/layout/CrmLayout';
import PartnerLayout from './components/layout/PartnerLayout';
import SubUserLayout from './components/layout/SubUserLayout';


import StudentDetails from './pages/admin/StudentDetails';  // ← NEW








import AdminDashboard from './pages/admin/AdminDashboard';
import CourseManagement from './pages/admin/CourseManagement';
import CourseWizard from './pages/admin/CourseWizard';
import UserManagement from './pages/admin/UserManagement';
import RolesPermissions from './pages/admin/RolesPermissions';
import FinanceDashboard from './pages/admin/FinanceDashboard';
import AdsManagement from './pages/admin/AdsManagement';
import BroadcastCenter from './pages/admin/BroadcastCenter';
import CategoryManagement from './pages/admin/CategoryManagement';
import CouponManagement from './pages/admin/CouponManagement';
import CertificateTemplates from './pages/admin/CertificateTemplates';
import SystemHealth from './pages/admin/SystemHealth';
import AuditLogs from './pages/admin/AuditLogs';
import TenantManagement from './pages/admin/TenantManagement';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import SettingsPage from './pages/admin/SettingsPage';

import StudentDashboard from './pages/student/StudentDashboard';
import CourseCatalog from './pages/student/CourseCatalog';
import CourseDetail from './pages/student/CourseDetail';
import CoursePlayer from './pages/student/CoursePlayer';
import MyCourses from './pages/student/MyCourses';
import StudentCertificates from './pages/student/StudentCertificates';
import StudentProfile from './pages/student/StudentProfile';



import StudentSupportChat from './pages/student/StudentSupportChat';








import CircuitSimulator from './pages/student/CircuitSimulator';
import StudentForum from './pages/student/StudentForum';
import StudentSupport from './pages/student/StudentSupport';
import PaymentHistory from './pages/student/PaymentHistory';
import LiveSessions from './pages/student/LiveSessions';
import Leaderboard from './pages/student/Leaderboard';
import StudentManagement from './pages/crm/StudentManagement';

import HrDashboard from './pages/hr/HrDashboard';
import EmployeeManagement from './pages/hr/EmployeeManagement';
import DepartmentManagement from './pages/hr/DepartmentManagement';
import AttendanceLeave from './pages/hr/AttendanceLeave';
import PayrollManagement from './pages/hr/PayrollManagement';
import Recruitment from './pages/hr/Recruitment';

import Documents from './pages/hr/Documents';
import Onboarding from './pages/hr/Onboarding.tsx';
import Performance from './pages/hr/Performance';
import Reports from './pages/hr/Reports';
import Notifications from './pages/hr/Notifications';
import Settings from './pages/hr/Settings.tsx';


import TelecallerDashboard from './pages/telecaller/TelecallerDashboard';
import LeadQueue from './pages/telecaller/LeadQueue';
import CallPerformance from './pages/telecaller/CallPerformance';
import TelecallerSupport from './pages/telecaller/TelecallerSupport';


         
//r 20-7
import CallScripts from './pages/telecaller/CallScripts';
import CallLogs from './pages/telecaller/CallLogs';
import FollowUps from './pages/telecaller/FollowUps';

import CrmDashboard from './pages/crm/CrmDashboard';
import LeadPipeline from './pages/crm/LeadPipeline';
import SalesReports from './pages/crm/SalesReports';
import CRMSupport from './pages/crm/CRMSupport';
import CRMSupportChat from './pages/crm/CRMSupportChat';
import MarketingCRM from './pages/crm/MarketingCRM';
import MobileCRM from './pages/crm/MobileCRM';
import AIEngine from './pages/crm/AIEngine';
import AIChatbot from './pages/crm/AIChatbot';
import Productivity from './pages/crm/Productivity';
import BillingInvoices from './pages/crm/BillingInvoices';
import CRMSettings from './pages/crm/CRMSettings';





import PartnerDashboard from './pages/partner/PartnerDashboard';
import PartnerCourses from './pages/partner/PartnerCourses';
import PartnerPayouts from './pages/partner/PartnerPayouts';
import PartnerAnalytics from './pages/partner/PartnerAnalytics';
import PartnerKYC from './pages/partner/PartnerKYC';



import PartnerLeads from './pages/partner/PartnerLeads';
import PartnerAdmissions from './pages/partner/PartnerAdmissions';
import PartnerPlan from './pages/partner/PartnerPlan';
import PartnerCertificates from './pages/partner/PartnerCertificates';
import PartnerManagement from './pages/admin/PartnerManagement';











import SubUserDashboard from './pages/sub-user/SubUserDashboard';
import SubUserTasks from './pages/sub-user/SubUserTasks';






////sagar
//import HrDashboard from './pages/hr/HrDashboard';
//import EmployeeManagement from './pages/hr/EmployeeManagement';
import EmployeeProfile from './pages/hr/EmployeeProfile.tsx';
import AttendanceManagement from './pages/hr/AttendanceManagement.tsx';
import LeaveManagement from './pages/hr/LeaveManagement.tsx';
//import PayrollManagement from './pages/hr/PayrollManagement';
//import Recruitment from './pages/hr/Recruitment';
import TrainingManagement from './pages/hr/TrainingManagement.tsx';
import PerformanceManagement from './pages/hr/PerformanceManagement.tsx';
import EmployeeReports from './pages/hr/EmployeeReports.tsx';
import HrSettings from './pages/hr/HrSettings.tsx';




















function App() {
  const dispatch = useDispatch();
  const themeMode = useSelector((state: RootState) => state.theme.mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
  }, [themeMode]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify/:certId" element={<CertificateVerifyPage />} />

      {/* Admin Panel */}
      <Route path="/admin" element={<ProtectedRoute roles={['super_admin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="courses" element={<CourseManagement />} />
        <Route path="courses/new" element={<CourseWizard />} />
        <Route path="courses/:id/edit" element={<CourseWizard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="roles" element={<RolesPermissions />} />
        <Route path="finance" element={<FinanceDashboard />} />
        <Route path="ads" element={<AdsManagement />} />
        <Route path="broadcast" element={<BroadcastCenter />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="coupons" element={<CouponManagement />} />
        <Route path="certificates" element={<CertificateTemplates />} />
        <Route path="system-health" element={<SystemHealth />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="tenants" element={<TenantManagement />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="/admin/students" element={<StudentDetails />} />
<Route path="/admin/telecaller-performance" element={<CallPerformance />} />
 <Route path="partners" element={<PartnerManagement />} />

      </Route>

      {/* Sub-User Panel */}
      <Route path="/sub-admin" element={<ProtectedRoute roles={['sub_admin']}><SubUserLayout /></ProtectedRoute>}>
        <Route index element={<SubUserDashboard />} />
        <Route path="tasks" element={<SubUserTasks />} />
        <Route path="courses" element={<CourseManagement />} />
      </Route>

      {/* Student Panel */}
      <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="catalog" element={<CourseCatalog />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="learn/:id" element={<CoursePlayer />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="certificates" element={<StudentCertificates />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="simulator" element={<CircuitSimulator />} />
        <Route path="forum" element={<StudentForum />} />
        <Route path="support" element={<StudentSupport />} />
        <Route path="payments" element={<PaymentHistory />} />
        <Route path="live-sessions" element={<LiveSessions />} />
        <Route path="leaderboard" element={<Leaderboard />} />
         <Route path="support/:id" element={<StudentSupportChat />} />
      </Route>

    {/* HR Panel */}
      <Route path="/hr" element={<ProtectedRoute roles={['hr']}><HrLayout /></ProtectedRoute>}>
        {/* <Route index element={<HrDashboard />} />
        <Route path="employees" element={<EmployeeManagement />} />
        <Route path="departments" element={<DepartmentManagement />} />
        <Route path="attendance" element={<AttendanceLeave />} />
        <Route path="payroll" element={<PayrollManagement />} />
        <Route path="recruitment" element={<Recruitment />} />
          <Route path="documents" element={<Documents />} />
          <Route path="onboarding" element={<Onboarding />} />
             <Route path="performance" element={<Performance />} />
             <Route path="reports" element={<Reports />} />
              <Route path="notifications" element={<Notifications />} />
                      <Route path="settings" element={<Settings />} /> */}







                       <Route index element={<HrDashboard />} />
  <Route path="employees" element={<EmployeeManagement />} />
  <Route path="employees/:id" element={<EmployeeProfile />} />
  <Route path="attendance" element={<AttendanceManagement />} />
  <Route path="leaves" element={<LeaveManagement />} />
  <Route path="payroll" element={<PayrollManagement />} />
  <Route path="recruitment" element={<Recruitment />} />
  <Route path="training" element={<TrainingManagement />} />
  <Route path="performance" element={<PerformanceManagement />} />
  <Route path="reports" element={<EmployeeReports />} />
  <Route path="settings" element={<HrSettings />} />
      </Route>


      {/* Telecaller Panel */}
      <Route path="/telecaller" element={<ProtectedRoute roles={['telecaller']}><TelecallerLayout /></ProtectedRoute>}>
        <Route index element={<TelecallerDashboard />} />
        <Route path="leads" element={<LeadQueue />} />
  <Route path="support" element={<TelecallerSupport />} />
          <Route path="performance" element={<CallPerformance />} />
          {/* r 20-7 */}
 <Route path="scripts" element={<CallScripts />} />     
          <Route path="call-logs" element={<CallLogs />} />
          <Route path="follow-ups" element={<FollowUps />} />

      </Route>

      {/* CRM Panel */}
      <Route path="/crm" element={<ProtectedRoute roles={['crm']}><CrmLayout /></ProtectedRoute>}>
        <Route index element={<CrmDashboard />} />
        <Route path="pipeline"    element={<LeadPipeline />} />
        <Route path="reports"     element={<SalesReports />} />
        <Route path="students"    element={<StudentManagement />} />
        <Route path="support"     element={<CRMSupport />} />
        <Route path="support/:id" element={<CRMSupportChat />} />
        <Route path="marketing"   element={<MarketingCRM />} />
        <Route path="mobile-crm"  element={<MobileCRM />} />
        <Route path="ai-engine"   element={<AIEngine />} />
        <Route path="ai-chatbot"  element={<AIChatbot />} />
        <Route path="productivity" element={<Productivity />} />
        <Route path="billing"     element={<BillingInvoices />} />
        <Route path="settings"    element={<CRMSettings />} />
      </Route>

      {/* Partner Panel */}
      {/* <Route path="/partner" element={<ProtectedRoute roles={['partner']}><PartnerLayout /></ProtectedRoute>}>
        <Route index element={<PartnerDashboard />} />
        <Route path="courses" element={<PartnerCourses />} />
        <Route path="payouts" element={<PartnerPayouts />} />
      </Route> */}


<Route
          path="/partner"
          element={
            <ProtectedRoute roles={['partner']}>
              <PartnerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<PartnerDashboard />} />
          <Route path="courses" element={<PartnerCourses />} />
            <Route path="courses/new" element={<PartnerCourseWizard />} />  {/* ← NEW */}
  <Route path="courses/:id/edit" element={<PartnerCourseWizard />} />  {/* ← NEW */}
          <Route path="courses/new" element={<CourseWizard />} />
          <Route path="courses/:id/edit" element={<CourseWizard />} />
          <Route path="leads" element={<PartnerLeads />} />
          <Route path="admissions" element={<PartnerAdmissions />} />
          <Route path="certificates" element={<PartnerCertificates />} />
          <Route path="plan" element={<PartnerPlan />} />
          <Route path="payouts" element={<PartnerPayouts />} />
            <Route path="analytics" element={<PartnerAnalytics />} />
            <Route path="kyc" element={<PartnerKYC />} />

          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="support" element={<StudentSupport />} />
          <Route path="notifications" element={<BroadcastCenter />} />
          <Route path="settings" element={<SettingsPage />} />

        </Route>



      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
