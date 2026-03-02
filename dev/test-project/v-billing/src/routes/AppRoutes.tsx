import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '@config/routes.config';
import { PrivateRoute } from './PrivateRoute';
import { PublicRoute } from './PublicRoute';

// Pages
import { Dashboard } from '@pages/Dashboard';
import { InvoiceList, InvoiceCreate, InvoiceDetails, InvoiceEdit } from '@pages/Invoices';
import { CustomerList, CustomerCreate, CustomerDetails, CustomerEdit } from '@pages/Customers';
import { PaymentList, PaymentCreate, PaymentDetails } from '@pages/Payments';
import { Reports } from '@pages/Reports';
import { Settings } from '@pages/Settings';
import { Login } from '@pages/Auth/Login';
import { Register } from '@pages/Auth/Register';
import { ForgotPassword } from '@pages/Auth/ForgotPassword';
import { NotFound } from '@pages/NotFound';
import PdfViewerExample from '@/components/common/PdfViewer/PdfViewerExample';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<PrivateRoute />}>
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        
        {/* Invoice Routes */}
        <Route path={ROUTES.INVOICES} element={<InvoiceList />} />
        <Route path={ROUTES.INVOICE_CREATE} element={<InvoiceCreate />} />
        <Route path={ROUTES.INVOICE_DETAILS} element={<InvoiceDetails />} />
        <Route path={ROUTES.INVOICE_EDIT} element={<InvoiceEdit />} />
        
        {/* Customer Routes */}
        <Route path={ROUTES.CUSTOMERS} element={<CustomerList />} />
        <Route path={ROUTES.CUSTOMER_CREATE} element={<CustomerCreate />} />
        <Route path={ROUTES.CUSTOMER_DETAILS} element={<CustomerDetails />} />
        <Route path={ROUTES.CUSTOMER_EDIT} element={<CustomerEdit />} />
        
        {/* Payment Routes */}
        <Route path={ROUTES.PAYMENTS} element={<PaymentList />} />
        <Route path={ROUTES.PAYMENT_CREATE} element={<PaymentCreate />} />
        <Route path={ROUTES.PAYMENT_DETAILS} element={<PaymentDetails />} />
        
        {/* Reports */}
        <Route path={ROUTES.REPORTS} element={<Reports />} />
        
        {/* Settings */}
        <Route path={ROUTES.SETTINGS} element={<Settings />} />

         {/* PDF Viewer */}
        <Route path={ROUTES.PDF_VIEWER} element={<PdfViewerExample />} />
      </Route>

      {/* Redirect root to dashboard */}
      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      
      {/* 404 Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};
