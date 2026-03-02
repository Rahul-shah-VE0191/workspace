// Application configuration
export const appConfig = {
  name: import.meta.env.VITE_APP_NAME || 'V-Billing',
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  // Use mock/static data instead of real API calls
  useMockData: import.meta.env.VITE_USE_MOCK_DATA === 'true',
};

export const paginationConfig = {
  defaultPage: 1,
  defaultLimit: 10,
  limitOptions: [10, 25, 50, 100],
};

export const dateConfig = {
  displayFormat: 'MMM dd, yyyy',
  inputFormat: 'yyyy-MM-dd',
  dateTimeFormat: 'MMM dd, yyyy HH:mm',
};

export const currencyConfig = {
  currency: 'USD',
  locale: 'en-US',
};
