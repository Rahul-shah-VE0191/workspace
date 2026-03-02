import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const CustomerEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <Button
          variant="ghost"
          leftIcon={<FiArrowLeft />}
          onClick={() => navigate(ROUTES.CUSTOMERS)}
        >
          Back to Customers
        </Button>
        <h1 className="page-title mt-4">Edit Customer #{id}</h1>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Customer edit form coming soon...
        </p>
      </Card>
    </div>
  );
};

export default CustomerEdit;
