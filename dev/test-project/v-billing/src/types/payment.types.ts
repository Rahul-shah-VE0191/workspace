export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  paymentDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'check' | 'other';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface CreatePaymentData {
  invoiceId: string;
  amount: number;
  method: PaymentMethod;
  paymentDate: string;
  transactionId?: string;
  notes?: string;
}

export interface UpdatePaymentData extends Partial<CreatePaymentData> {
  status?: PaymentStatus;
}

export interface PaymentFilters {
  status?: PaymentStatus;
  method?: PaymentMethod;
  invoiceId?: string;
  customerId?: string;
  startDate?: string;
  endDate?: string;
}

export interface PaymentSummary {
  totalPayments: number;
  totalAmount: number;
  completedPayments: number;
  pendingPayments: number;
}
