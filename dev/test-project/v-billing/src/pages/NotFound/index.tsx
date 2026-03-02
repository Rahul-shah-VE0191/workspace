import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@components/common/Button';
import { ROUTES } from '@config/routes.config';

export const NotFound: React.FC = () => {
  return (
    <div className="flex-col flex-center min-h-screen">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
      <p className="text-secondary mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to={ROUTES.DASHBOARD}>
        <Button>Go to Dashboard</Button>
      </Link>
    </div>
  );
};

export default NotFound;
