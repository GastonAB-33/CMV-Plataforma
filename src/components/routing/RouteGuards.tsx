import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  AppFeatureKey,
  hasPermissionAtLeastForUser,
  PermissionLevel,
} from '../../lib/permissionsMatrix';

interface GuardProps {
  children: ReactNode;
}

export const RequireAuth = ({ children }: GuardProps) => {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};

export const RedirectIfAuthenticated = ({ children }: GuardProps) => {
  const { isAuthenticated, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const RequirePermission = ({
  feature,
  minimum = 'view',
  children,
}: {
  feature: AppFeatureKey;
  minimum?: Exclude<PermissionLevel, 'none'>;
  children: ReactNode;
}) => {
  const { user, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return null;
  }

  if (!hasPermissionAtLeastForUser(user, feature, minimum)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
