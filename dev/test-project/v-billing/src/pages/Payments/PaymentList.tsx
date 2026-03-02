import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';

export const PaymentList: React.FC = () => {
  return (
    <div className="page">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track and manage payments</p>
        </div>
        <Link to={ROUTES.PAYMENT_CREATE}>
          <Button leftIcon={<FiPlus />}>Record Payment</Button>
        </Link>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Payment list coming soon...
        </p>
      </Card>
    </div>
  );
};

export default PaymentList;
