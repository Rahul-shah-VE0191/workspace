import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const PaymentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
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
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Payment details for #{id} coming soon...
        </p>
      </Card>
    </div>
  );
};

export default PaymentDetails;
