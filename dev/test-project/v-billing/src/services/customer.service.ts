import { apiClient } from '@api/axios';
import { API_ENDPOINTS } from '@api/endpoints';
import type {
  Customer,
  CreateCustomerData,
  UpdateCustomerData,
  CustomerFilters,
  CustomerSummary,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

class CustomerService {
  async getCustomers(
    params?: PaginationParams & CustomerFilters
  ): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get<PaginatedResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.LIST, {
      params,
    });
    return response.data;
  }

  async getCustomerById(id: string): Promise<Customer> {
    const response = await apiClient.get<Customer>(API_ENDPOINTS.CUSTOMERS.DETAIL(id));
    return response.data;
  }

  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    const response = await apiClient.post<Customer>(API_ENDPOINTS.CUSTOMERS.CREATE, data);
    return response.data;
  }

  async updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer> {
    const response = await apiClient.put<Customer>(API_ENDPOINTS.CUSTOMERS.UPDATE(id), data);
    return response.data;
  }

  async deleteCustomer(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.CUSTOMERS.DELETE(id));
  }

  async getCustomerSummary(): Promise<CustomerSummary> {
    const response = await apiClient.get<CustomerSummary>(API_ENDPOINTS.CUSTOMERS.SUMMARY);
    return response.data;
  }

  async getCustomerInvoices(id: string): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get<PaginatedResponse<Customer>>(
      API_ENDPOINTS.CUSTOMERS.INVOICES(id)
    );
    return response.data;
  }
}

export const customerService = new CustomerService();
