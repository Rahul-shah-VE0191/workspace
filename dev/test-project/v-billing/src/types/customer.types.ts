export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address: Address;
  billingAddress?: Address;
  taxId?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface CreateCustomerData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address: Address;
  billingAddress?: Address;
  taxId?: string;
  notes?: string;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {
  isActive?: boolean;
}

export interface CustomerFilters {
  search?: string;
  isActive?: boolean;
  company?: string;
}

export interface CustomerSummary {
  totalCustomers: number;
  activeCustomers: number;
  totalRevenue: number;
}
