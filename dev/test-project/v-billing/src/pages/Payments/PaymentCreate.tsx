import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const PaymentCreate: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <Button
          variant="ghost"
          leftIcon={<FiArrowLeft />}
          onClick={() => navigate(ROUTES.PAYMENTS)}
        >
          Back to Payments
        </Button>
        <h1 className="page-title mt-4">Record Payment</h1>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Payment recording form coming soon...
        </p>
      </Card>
    </div>
  );
};

export default PaymentCreate;
