import { apiClient } from '../axios';
import { API_ENDPOINTS } from '../endpoints';
import type {
  Invoice,
  CreateInvoiceData,
  UpdateInvoiceData,
  InvoiceFilters,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

export const invoiceApi = {
  getAll: (params?: PaginationParams & InvoiceFilters) =>
    apiClient.get<PaginatedResponse<Invoice>>(API_ENDPOINTS.INVOICES.LIST, { params }),

  getById: (id: string) =>
    apiClient.get<Invoice>(API_ENDPOINTS.INVOICES.DETAIL(id)),

  create: (data: CreateInvoiceData) =>
    apiClient.post<Invoice>(API_ENDPOINTS.INVOICES.CREATE, data),

  update: (id: string, data: UpdateInvoiceData) =>
    apiClient.put<Invoice>(API_ENDPOINTS.INVOICES.UPDATE(id), data),

  delete: (id: string) =>
    apiClient.delete(API_ENDPOINTS.INVOICES.DELETE(id)),

  downloadPdf: (id: string) =>
    apiClient.get(API_ENDPOINTS.INVOICES.PDF(id), { responseType: 'blob' }),

  send: (id: string) =>
    apiClient.post(API_ENDPOINTS.INVOICES.SEND(id)),
};
