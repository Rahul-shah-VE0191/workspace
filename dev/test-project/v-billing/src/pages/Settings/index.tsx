import React from 'react';
import { Card } from '@components/common/Card';

export const Settings: React.FC = () => {
  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      <Card>
        <p className="text-center py-8 text-secondary">
          Settings panel coming soon...
        </p>
      </Card>
    </div>
  );
};

export default Settings;
