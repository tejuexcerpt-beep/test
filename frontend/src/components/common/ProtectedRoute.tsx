import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface Props {
  children: React.ReactNode;
  roles?: string[];
}

const panelRedirect: Record<string, string> = {
  super_admin: '/admin',
  sub_admin: '/sub-admin',
  student: '/student',
  hr: '/hr',
  telecaller: '/telecaller',
  crm: '/crm',
  partner: '/partner',
};

const ProtectedRoute: React.FC<Props> = ({ children, roles }) => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={panelRedirect[user.role] || '/'} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
