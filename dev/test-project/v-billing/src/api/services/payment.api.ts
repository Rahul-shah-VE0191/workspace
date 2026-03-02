import { apiClient } from '../axios';
import { API_ENDPOINTS } from '../endpoints';
import type {
  Payment,
  CreatePaymentData,
  UpdatePaymentData,
  PaymentFilters,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

export const paymentApi = {
  getAll: (params?: PaginationParams & PaymentFilters) =>
    apiClient.get<PaginatedResponse<Payment>>(API_ENDPOINTS.PAYMENTS.LIST, { params }),

  getById: (id: string) =>
    apiClient.get<Payment>(API_ENDPOINTS.PAYMENTS.DETAIL(id)),

  create: (data: CreatePaymentData) =>
    apiClient.post<Payment>(API_ENDPOINTS.PAYMENTS.CREATE, data),

  update: (id: string, data: UpdatePaymentData) =>
    apiClient.put<Payment>(API_ENDPOINTS.PAYMENTS.UPDATE(id), data),

  delete: (id: string) =>
    apiClient.delete(API_ENDPOINTS.PAYMENTS.DELETE(id)),

  refund: (id: string) =>
    apiClient.post(API_ENDPOINTS.PAYMENTS.REFUND(id)),
};
