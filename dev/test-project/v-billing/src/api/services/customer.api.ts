import { apiClient } from '../axios';
import { API_ENDPOINTS } from '../endpoints';
import type {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
  CustomerFilters,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

export const customerApi = {
  getAll: (params?: PaginationParams & CustomerFilters) =>
    apiClient.get<PaginatedResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.LIST, { params }),

  getById: (id: string) =>
    apiClient.get<Customer>(API_ENDPOINTS.CUSTOMERS.DETAIL(id)),

  create: (data: CreateCustomerData) =>
    apiClient.post<Customer>(API_ENDPOINTS.CUSTOMERS.CREATE, data),

  update: (id: string, data: UpdateCustomerData) =>
    apiClient.put<Customer>(API_ENDPOINTS.CUSTOMERS.UPDATE(id), data),

  delete: (id: string) =>
    apiClient.delete(API_ENDPOINTS.CUSTOMERS.DELETE(id)),

  getInvoices: (id: string) =>
    apiClient.get(API_ENDPOINTS.CUSTOMERS.INVOICES(id)),
};
