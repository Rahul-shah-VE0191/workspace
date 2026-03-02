// Mock data for static mode - demonstrates how the app works without a real API

import type { User, LoginResponse } from '@/types';
import type { Customer } from '@/types/customer.types';
import type { Invoice, InvoiceStatus } from '@/types/invoice.types';
import type { Payment } from '@/types/payment.types';

// Mock Users for login
export const mockUsers = [
  {
    email: 'admin@vbilling.com',
    password: 'admin123',
    user: {
      id: 'user-001',
      email: 'admin@vbilling.com',
      firstName: 'John',
      lastName: 'Admin',
      role: 'admin' as const,
      avatar: '/assets/images/avatars/admin.png',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    },
  },
  {
    email: 'user@vbilling.com',
    password: 'user123',
    user: {
      id: 'user-002',
      email: 'user@vbilling.com',
      firstName: 'Jane',
      lastName: 'User',
      role: 'user' as const,
      avatar: '/assets/images/avatars/user.png',
      createdAt: '2024-01-15T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z',
    },
  },
  {
    email: 'demo@vbilling.com',
    password: 'demo123',
    user: {
      id: 'user-003',
      email: 'demo@vbilling.com',
      firstName: 'Demo',
      lastName: 'Account',
      role: 'manager' as const,
      avatar: '/assets/images/avatars/demo.png',
      createdAt: '2024-02-01T00:00:00.000Z',
      updatedAt: '2024-02-01T00:00:00.000Z',
    },
  },
];

// Mock Customers
export const mockCustomers: Customer[] = [
  {
    id: 'cust-001',
    name: 'Acme Corporation',
    email: 'billing@acme.com',
    phone: '+1 (555) 123-4567',
    company: 'Acme Corporation',
    address: {
      street: '123 Business Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
    },
    taxId: 'TAX-12345678',
    notes: 'Premium customer since 2020',
    isActive: true,
    createdAt: '2024-01-10T00:00:00.000Z',
    updatedAt: '2024-01-10T00:00:00.000Z',
  },
  {
    id: 'cust-002',
    name: 'TechStart Inc',
    email: 'accounts@techstart.io',
    phone: '+1 (555) 987-6543',
    company: 'TechStart Inc',
    address: {
      street: '456 Innovation Blvd',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      country: 'USA',
    },
    taxId: 'TAX-87654321',
    notes: 'Startup - flexible payment terms',
    isActive: true,
    createdAt: '2024-02-15T00:00:00.000Z',
    updatedAt: '2024-02-15T00:00:00.000Z',
  },
  {
    id: 'cust-003',
    name: 'Global Services LLC',
    email: 'finance@globalservices.com',
    phone: '+1 (555) 456-7890',
    company: 'Global Services LLC',
    address: {
      street: '789 Enterprise Way',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA',
    },
    isActive: true,
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-01T00:00:00.000Z',
  },
  {
    id: 'cust-004',
    name: 'Creative Design Studio',
    email: 'hello@creativedesign.co',
    phone: '+1 (555) 321-0987',
    company: 'Creative Design Studio',
    address: {
      street: '321 Art Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'USA',
    },
    notes: 'Design agency - monthly retainer',
    isActive: true,
    createdAt: '2024-01-20T00:00:00.000Z',
    updatedAt: '2024-01-20T00:00:00.000Z',
  },
  {
    id: 'cust-005',
    name: 'Healthcare Solutions',
    email: 'billing@healthsolutions.org',
    phone: '+1 (555) 654-3210',
    company: 'Healthcare Solutions',
    address: {
      street: '555 Medical Center Dr',
      city: 'Boston',
      state: 'MA',
      zipCode: '02101',
      country: 'USA',
    },
    isActive: false,
    createdAt: '2023-06-15T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

// Mock Invoices
export const mockInvoices: Invoice[] = [
  {
    id: 'inv-001',
    invoiceNumber: 'INV-2024-001',
    customerId: 'cust-001',
    customerName: 'Acme Corporation',
    status: 'paid' as InvoiceStatus,
    issueDate: '2024-01-15',
    dueDate: '2024-02-15',
    items: [
      { id: 'item-1', description: 'Web Development Services', quantity: 40, unitPrice: 150, amount: 6000 },
      { id: 'item-2', description: 'UI/UX Design', quantity: 20, unitPrice: 120, amount: 2400 },
    ],
    subtotal: 8400,
    taxRate: 10,
    taxAmount: 840,
    discount: 0,
    totalAmount: 9240,
    notes: 'Thank you for your business!',
    createdAt: '2024-01-15T00:00:00.000Z',
    updatedAt: '2024-02-10T00:00:00.000Z',
  },
  {
    id: 'inv-002',
    invoiceNumber: 'INV-2024-002',
    customerId: 'cust-002',
    customerName: 'TechStart Inc',
    status: 'pending' as InvoiceStatus,
    issueDate: '2024-02-01',
    dueDate: '2024-03-01',
    items: [
      { id: 'item-1', description: 'Mobile App Development', quantity: 80, unitPrice: 175, amount: 14000 },
      { id: 'item-2', description: 'API Integration', quantity: 16, unitPrice: 200, amount: 3200 },
    ],
    subtotal: 17200,
    taxRate: 8.5,
    taxAmount: 1462,
    discount: 500,
    totalAmount: 18162,
    createdAt: '2024-02-01T00:00:00.000Z',
    updatedAt: '2024-02-01T00:00:00.000Z',
  },
  {
    id: 'inv-003',
    invoiceNumber: 'INV-2024-003',
    customerId: 'cust-003',
    customerName: 'Global Services LLC',
    status: 'overdue' as InvoiceStatus,
    issueDate: '2024-01-01',
    dueDate: '2024-01-31',
    items: [
      { id: 'item-1', description: 'Consulting Services', quantity: 24, unitPrice: 250, amount: 6000 },
    ],
    subtotal: 6000,
    taxRate: 10,
    taxAmount: 600,
    discount: 0,
    totalAmount: 6600,
    notes: 'Payment overdue - please remit immediately',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-02-15T00:00:00.000Z',
  },
  {
    id: 'inv-004',
    invoiceNumber: 'INV-2024-004',
    customerId: 'cust-004',
    customerName: 'Creative Design Studio',
    status: 'draft' as InvoiceStatus,
    issueDate: '2024-02-20',
    dueDate: '2024-03-20',
    items: [
      { id: 'item-1', description: 'Monthly Retainer - February', quantity: 1, unitPrice: 5000, amount: 5000 },
      { id: 'item-2', description: 'Additional Design Work', quantity: 10, unitPrice: 100, amount: 1000 },
    ],
    subtotal: 6000,
    taxRate: 9,
    taxAmount: 540,
    discount: 200,
    totalAmount: 6340,
    createdAt: '2024-02-20T00:00:00.000Z',
    updatedAt: '2024-02-20T00:00:00.000Z',
  },
  {
    id: 'inv-005',
    invoiceNumber: 'INV-2024-005',
    customerId: 'cust-001',
    customerName: 'Acme Corporation',
    status: 'paid' as InvoiceStatus,
    issueDate: '2024-02-01',
    dueDate: '2024-03-01',
    items: [
      { id: 'item-1', description: 'Maintenance & Support', quantity: 1, unitPrice: 2500, amount: 2500 },
    ],
    subtotal: 2500,
    taxRate: 10,
    taxAmount: 250,
    discount: 0,
    totalAmount: 2750,
    createdAt: '2024-02-01T00:00:00.000Z',
    updatedAt: '2024-02-25T00:00:00.000Z',
  },
];

// Mock Payments
export const mockPayments: Payment[] = [
  {
    id: 'pay-001',
    invoiceId: 'inv-001',
    invoiceNumber: 'INV-2024-001',
    customerId: 'cust-001',
    customerName: 'Acme Corporation',
    amount: 9240,
    paymentDate: '2024-02-10',
    method: 'bank_transfer',
    status: 'completed',
    transactionId: 'TXN-20240210-001',
    notes: 'Full payment received',
    createdAt: '2024-02-10T00:00:00.000Z',
    updatedAt: '2024-02-10T00:00:00.000Z',
  },
  {
    id: 'pay-002',
    invoiceId: 'inv-005',
    invoiceNumber: 'INV-2024-005',
    customerId: 'cust-001',
    customerName: 'Acme Corporation',
    amount: 2750,
    paymentDate: '2024-02-25',
    method: 'credit_card',
    status: 'completed',
    transactionId: 'TXN-20240225-001',
    createdAt: '2024-02-25T00:00:00.000Z',
    updatedAt: '2024-02-25T00:00:00.000Z',
  },
  {
    id: 'pay-003',
    invoiceId: 'inv-002',
    invoiceNumber: 'INV-2024-002',
    customerId: 'cust-002',
    customerName: 'TechStart Inc',
    amount: 5000,
    paymentDate: '2024-02-20',
    method: 'bank_transfer',
    status: 'pending',
    notes: 'Partial payment - remaining balance due',
    createdAt: '2024-02-20T00:00:00.000Z',
    updatedAt: '2024-02-20T00:00:00.000Z',
  },
];

// Dashboard Statistics
export const mockDashboardStats = {
  totalRevenue: 124563.0,
  revenueChange: 12.5,
  totalInvoices: 1234,
  invoicesChange: 8.2,
  totalCustomers: 456,
  customersChange: 3.1,
  pendingPayments: 12345.0,
  pendingChange: -2.3,
};

// Recent Activity for Dashboard
export const mockRecentActivity = [
  {
    id: 'act-001',
    type: 'payment',
    title: 'Payment Received',
    description: 'Acme Corporation paid $2,750.00 for INV-2024-005',
    timestamp: '2024-02-25T14:30:00.000Z',
    icon: 'payment',
  },
  {
    id: 'act-002',
    type: 'invoice',
    title: 'Invoice Created',
    description: 'New invoice INV-2024-004 created for Creative Design Studio',
    timestamp: '2024-02-20T10:15:00.000Z',
    icon: 'invoice',
  },
  {
    id: 'act-003',
    type: 'customer',
    title: 'New Customer',
    description: 'Global Services LLC added as a new customer',
    timestamp: '2024-02-18T09:00:00.000Z',
    icon: 'customer',
  },
  {
    id: 'act-004',
    type: 'payment',
    title: 'Payment Received',
    description: 'Acme Corporation paid $9,240.00 for INV-2024-001',
    timestamp: '2024-02-10T16:45:00.000Z',
    icon: 'payment',
  },
  {
    id: 'act-005',
    type: 'invoice',
    title: 'Invoice Overdue',
    description: 'INV-2024-003 from Global Services LLC is now overdue',
    timestamp: '2024-02-01T00:00:00.000Z',
    icon: 'warning',
  },
];

// Helper function to generate mock tokens
export const generateMockTokens = () => ({
  accessToken: `mock_access_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  refreshToken: `mock_refresh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
});

// Mock login function
export const mockLogin = (email: string, password: string): Promise<LoginResponse> => {
  return new Promise((resolve, reject) => {
    // Simulate network delay
    setTimeout(() => {
      const foundUser = mockUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (foundUser) {
        resolve({
          user: foundUser.user,
          tokens: generateMockTokens(),
        });
      } else {
        reject(new Error('Invalid email or password'));
      }
    }, 800); // Simulate network latency
  });
};

// Mock register function
export const mockRegister = (data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<LoginResponse> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Check if user already exists
      const existingUser = mockUsers.find(
        (u) => u.email.toLowerCase() === data.email.toLowerCase()
      );

      if (existingUser) {
        reject(new Error('User with this email already exists'));
        return;
      }

      // Create new user
      const newUser: User = {
        id: `user-${Date.now()}`,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      resolve({
        user: newUser,
        tokens: generateMockTokens(),
      });
    }, 800);
  });
};
