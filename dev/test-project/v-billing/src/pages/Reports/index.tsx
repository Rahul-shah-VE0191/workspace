import React from 'react';
import { Card } from '@components/common/Card';

export const Reports: React.FC = () => {
  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">View analytics and generate reports</p>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Reports and analytics coming soon...
        </p>
      </Card>
    </div>
  );
};

export default Reports;
