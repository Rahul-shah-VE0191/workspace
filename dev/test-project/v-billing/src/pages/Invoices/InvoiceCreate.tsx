import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const InvoiceCreate: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <Button
          variant="ghost"
          leftIcon={<FiArrowLeft />}
          onClick={() => navigate(ROUTES.INVOICES)}
        >
          Back to Invoices
        </Button>
        <h1 className="page-title mt-4">Create Invoice</h1>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Invoice creation form coming soon...
        </p>
      </Card>
    </div>
  );
};

export default InvoiceCreate;
