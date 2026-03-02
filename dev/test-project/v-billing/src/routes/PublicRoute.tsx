import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { ROUTES } from '@config/routes.config';

interface LocationState {
  from?: {
    pathname: string;
  };
}

export const PublicRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const state = location.state as LocationState;

  if (isAuthenticated) {
    // Redirect to the page they came from or dashboard
    const from = state?.from?.pathname || ROUTES.DASHBOARD;
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
};
