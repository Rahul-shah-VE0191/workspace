import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const InvoiceList: React.FC = () => {
  return (
    <div className="page">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">Manage your invoices and billing</p>
        </div>
        <Link to={ROUTES.INVOICE_CREATE}>
          <Button leftIcon={<FiPlus />}>Create Invoice</Button>
        </Link>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Invoice list coming soon...
        </p>
      </Card>
    </div>
  );
};

export default InvoiceList;
