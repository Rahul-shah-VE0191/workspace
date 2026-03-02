/**
 * Claim List Models
 * Interfaces for claim list data structure and API responses
 */

export interface ClaimListItem {
  _id: string;
  claim_id: string;
  hospital_code: string;
  bill_procedure_code: number;
  bill_item_name: string;
  amount: number;
  unit_amount: number;
  quantity: number;
  master_category: string;
  irdai_payable: boolean;
  procedure_construct_payable_boolean: boolean;
  admissible_amount: number;
  admissible_amount_without_procedure_construct: number;
  tariff_text: string;
  tariff_matched: boolean;
  tariff_amount: number;
  procedure_construct_savings: number;
  allowed_quantity_by_construct: number;
  const_remarks: string;
  totalSavings: number;
  isFullyPayable: boolean;
  id: string;
}

export interface PaginationMetadata {
  currentPage: number;
  totalPages: number;
  totalResults: number;
  resultsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ClaimListResponse {
  status: string;
  results: number;
  pagination: PaginationMetadata;
  data: {
    claimListItems: ClaimListItem[];
  };
}

export interface ClaimListQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, any>;
}
