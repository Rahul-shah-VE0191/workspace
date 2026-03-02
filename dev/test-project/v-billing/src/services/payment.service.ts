import { apiClient } from '@api/axios';
import { API_ENDPOINTS } from '@api/endpoints';
import type {
  Payment,
  CreatePaymentData,
  UpdatePaymentData,
  PaymentFilters,
  PaymentSummary,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

class PaymentService {
  async getPayments(
    params?: PaginationParams & PaymentFilters
  ): Promise<PaginatedResponse<Payment>> {
    const response = await apiClient.get<PaginatedResponse<Payment>>(API_ENDPOINTS.PAYMENTS.LIST, {
      params,
    });
    return response.data;
  }

  async getPaymentById(id: string): Promise<Payment> {
    const response = await apiClient.get<Payment>(API_ENDPOINTS.PAYMENTS.DETAIL(id));
    return response.data;
  }

  async createPayment(data: CreatePaymentData): Promise<Payment> {
    const response = await apiClient.post<Payment>(API_ENDPOINTS.PAYMENTS.CREATE, data);
    return response.data;
  }

  async updatePayment(id: string, data: UpdatePaymentData): Promise<Payment> {
    const response = await apiClient.put<Payment>(API_ENDPOINTS.PAYMENTS.UPDATE(id), data);
    return response.data;
  }

  async deletePayment(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PAYMENTS.DELETE(id));
  }

  async getPaymentSummary(): Promise<PaymentSummary> {
    const response = await apiClient.get<PaymentSummary>(API_ENDPOINTS.PAYMENTS.SUMMARY);
    return response.data;
  }

  async refundPayment(id: string): Promise<Payment> {
    const response = await apiClient.post<Payment>(API_ENDPOINTS.PAYMENTS.REFUND(id));
    return response.data;
  }
}

export const paymentService = new PaymentService();
