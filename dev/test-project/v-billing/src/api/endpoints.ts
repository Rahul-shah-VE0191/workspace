// API Endpoints configuration
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
  },

  // Invoice endpoints
  INVOICES: {
    LIST: '/invoices',
    CREATE: '/invoices',
    DETAIL: (id: string) => `/invoices/${id}`,
    UPDATE: (id: string) => `/invoices/${id}`,
    DELETE: (id: string) => `/invoices/${id}`,
    SUMMARY: '/invoices/summary',
    PDF: (id: string) => `/invoices/${id}/pdf`,
    SEND: (id: string) => `/invoices/${id}/send`,
  },

  // Customer endpoints
  CUSTOMERS: {
    LIST: '/customers',
    CREATE: '/customers',
    DETAIL: (id: string) => `/customers/${id}`,
    UPDATE: (id: string) => `/customers/${id}`,
    DELETE: (id: string) => `/customers/${id}`,
    SUMMARY: '/customers/summary',
    INVOICES: (id: string) => `/customers/${id}/invoices`,
  },

  // Payment endpoints
  PAYMENTS: {
    LIST: '/payments',
    CREATE: '/payments',
    DETAIL: (id: string) => `/payments/${id}`,
    UPDATE: (id: string) => `/payments/${id}`,
    DELETE: (id: string) => `/payments/${id}`,
    SUMMARY: '/payments/summary',
    REFUND: (id: string) => `/payments/${id}/refund`,
  },

  // Reports endpoints
  REPORTS: {
    REVENUE: '/reports/revenue',
    INVOICES: '/reports/invoices',
    CUSTOMERS: '/reports/customers',
    PAYMENTS: '/reports/payments',
  },
} as const;
