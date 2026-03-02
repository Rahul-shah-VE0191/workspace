import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiEdit } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const InvoiceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header flex-between">
        <Button
          variant="ghost"
          leftIcon={<FiArrowLeft />}
          onClick={() => navigate(ROUTES.INVOICES)}
        >
          Back to Invoices
        </Button>
        <Button
          leftIcon={<FiEdit />}
          onClick={() => navigate(`/invoices/${id}/edit`)}
        >
          Edit Invoice
        </Button>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Invoice details for #{id} coming soon...
        </p>
      </Card>
    </div>
  );
};

export default InvoiceDetails;
