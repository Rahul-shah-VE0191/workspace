// Route paths configuration
export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Protected routes
  DASHBOARD: '/dashboard',
  
  // Invoices
  INVOICES: '/invoices',
  INVOICE_CREATE: '/invoices/create',
  INVOICE_DETAILS: '/invoices/:id',
  INVOICE_EDIT: '/invoices/:id/edit',
  
  // Customers
  CUSTOMERS: '/customers',
  CUSTOMER_CREATE: '/customers/create',
  CUSTOMER_DETAILS: '/customers/:id',
  CUSTOMER_EDIT: '/customers/:id/edit',
  
  // Payments
  PAYMENTS: '/payments',
  PAYMENT_CREATE: '/payments/create',
  PAYMENT_DETAILS: '/payments/:id',
  
  // Reports
  REPORTS: '/reports',
  REPORTS_REVENUE: '/reports/revenue',
  REPORTS_INVOICES: '/reports/invoices',
  REPORTS_CUSTOMERS: '/reports/customers',
  
  // Settings
  SETTINGS: '/settings',
  SETTINGS_PROFILE: '/settings/profile',
  SETTINGS_COMPANY: '/settings/company',
  SETTINGS_BILLING: '/settings/billing',

  PDF_VIEWER: '/pdf-viewer',

  // Error pages
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  SERVER_ERROR: '/500',
} as const;

// Navigation menu items
export const NAV_ITEMS = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: 'dashboard' },
  { label: 'Invoices', path: ROUTES.INVOICES, icon: 'invoice' },
  { label: 'Customers', path: ROUTES.CUSTOMERS, icon: 'customers' },
  { label: 'Payments', path: ROUTES.PAYMENTS, icon: 'payment' },
  { label: 'Reports', path: ROUTES.REPORTS, icon: 'reports' },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: 'settings' },
];
