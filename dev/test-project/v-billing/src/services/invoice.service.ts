import { apiClient } from '@api/axios';
import { API_ENDPOINTS } from '@api/endpoints';
import type {
  Invoice,
  CreateInvoiceData,
  UpdateInvoiceData,
  InvoiceFilters,
  InvoiceSummary,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

class InvoiceService {
  async getInvoices(
    params?: PaginationParams & InvoiceFilters
  ): Promise<PaginatedResponse<Invoice>> {
    const response = await apiClient.get<PaginatedResponse<Invoice>>(API_ENDPOINTS.INVOICES.LIST, {
      params,
    });
    return response.data;
  }

  async getInvoiceById(id: string): Promise<Invoice> {
    const response = await apiClient.get<Invoice>(API_ENDPOINTS.INVOICES.DETAIL(id));
    return response.data;
  }

  async createInvoice(data: CreateInvoiceData): Promise<Invoice> {
    const response = await apiClient.post<Invoice>(API_ENDPOINTS.INVOICES.CREATE, data);
    return response.data;
  }

  async updateInvoice(id: string, data: UpdateInvoiceData): Promise<Invoice> {
    const response = await apiClient.put<Invoice>(API_ENDPOINTS.INVOICES.UPDATE(id), data);
    return response.data;
  }

  async deleteInvoice(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.INVOICES.DELETE(id));
  }

  async getInvoiceSummary(): Promise<InvoiceSummary> {
    const response = await apiClient.get<InvoiceSummary>(API_ENDPOINTS.INVOICES.SUMMARY);
    return response.data;
  }

  async downloadInvoicePdf(id: string): Promise<Blob> {
    const response = await apiClient.get(API_ENDPOINTS.INVOICES.PDF(id), {
      responseType: 'blob',
    });
    return response.data;
  }

  async sendInvoiceEmail(id: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.INVOICES.SEND(id));
  }
}

export const invoiceService = new InvoiceService();
