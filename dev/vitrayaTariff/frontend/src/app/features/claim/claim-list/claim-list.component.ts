import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { DynamicTableComponent, TableConfig } from '@app/shared/components/dynamic-table/dynamic-table.component';
import { ClaimListService } from '@app/core/services/claim/claim-list.service';
import { ClaimListItem, ClaimListQueryParams, PaginationMetadata } from '@app/core/models/claim.model';

/**
 * ClaimListComponent
 * Displays paginated list of claims using dynamic table component
 */
@Component({
  selector: 'app-claim-list',
  standalone: true,
  imports: [DynamicTableComponent, CommonModule],
  templateUrl: './claim-list.component.html',
  styleUrl: './claim-list.component.scss'
})
export class ClaimListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Component state
  selectedRow: ClaimListItem | null = null;
  isLoading = false;
  errorMessage: string | null = null;
  
  // Pagination state
  currentPage = 1;
  pageSize = 10;
  pagination: PaginationMetadata | null = null;
  
  // Table configuration
  tableConfig: TableConfig = {
    columns: [
      { key: 'claim_id', label: 'Claim ID', sortable: true, filterable: true, type: 'text' },
      { key: 'hospital_code', label: 'Hospital Code', sortable: true, filterable: true, type: 'text' },
      { key: 'bill_item_name', label: 'Item Name', sortable: true, filterable: true, type: 'text' },
      { key: 'master_category', label: 'Category', sortable: true, filterable: true, type: 'text' },
      { key: 'amount', label: 'Amount', sortable: true, filterable: true, type: 'number' },
      { key: 'quantity', label: 'Quantity', sortable: true, filterable: true, type: 'number' },
      { key: 'admissible_amount', label: 'Admissible', sortable: true, filterable: true, type: 'number' },
      { key: 'tariff_amount', label: 'Tariff', sortable: true, filterable: true, type: 'number' },
      { key: 'totalSavings', label: 'Savings', sortable: true, filterable: true, type: 'number' },
      { key: 'isFullyPayable', label: 'Payable', sortable: true, filterable: true, type: 'boolean' }
    ],
    data: [],
    pageSize: 10,
    pageSizeOptions: [5, 10, 25, 50, 100],
    showSearch: true,
    showColumnFilters: true
  };

  constructor(
    private claimListService: ClaimListService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeComponent();
    this.loadClaimList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.claimListService.clearState();
  }

  /**
   * Initialize component subscriptions
   */
  private initializeComponent(): void {
    // Subscribe to claim list updates
    combineLatest([
      this.claimListService.claimList$,
      this.claimListService.pagination$,
      this.claimListService.loading$,
      this.claimListService.error$
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([claimList, pagination, loading, error]) => {
        this.tableConfig.data = claimList;
        this.pagination = pagination;
        this.isLoading = loading;
        this.errorMessage = error;
        
        if (pagination) {
          this.currentPage = pagination.currentPage;
          this.pageSize = pagination.resultsPerPage;
        }
      });
  }

  /**
   * Load claim list from API
   */
  loadClaimList(params?: Partial<ClaimListQueryParams>): void {
    const queryParams: ClaimListQueryParams = {
      page: this.currentPage,
      limit: this.pageSize,
      ...params
    };

    this.claimListService.getClaimList(queryParams)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Claim list loaded successfully:', response);
        },
        error: (error) => {
          console.error('Failed to load claim list:', error);
          this.errorMessage = 'Failed to load claim list. Please try again.';
        }
      });
  }

  /**
   * Handle row click event
   */
  onRowClick(row: ClaimListItem): void {
    this.selectedRow = row;
    console.log('Row clicked:', row);
    
    // Optional: Navigate to claim details page
    // this.router.navigate(['/claims', row.id]);
  }

  /**
   * Close modal
   */
  closeModal(): void {
    this.selectedRow = null;
  }

  /**
   * Handle page change
   */
  onPageChange(page: number): void {
    if (page !== this.currentPage) {
      this.currentPage = page;
      this.loadClaimList();
    }
  }

  /**
   * Handle page size change
   */
  onPageSizeChange(newPageSize: number): void {
    if (newPageSize !== this.pageSize) {
      this.pageSize = newPageSize;
      this.currentPage = 1; // Reset to first page
      this.loadClaimList();
    }
  }

  /**
   * Handle search
   */
  onSearch(searchTerm: string): void {
    this.currentPage = 1;
    this.loadClaimList({ search: searchTerm });
  }

  /**
   * Reload current page
   */
  reload(): void {
    this.loadClaimList();
  }

  /**
   * Navigate to next page
   */
  nextPage(): void {
    if (this.pagination?.hasNextPage) {
      this.onPageChange(this.currentPage + 1);
    }
  }

  /**
   * Navigate to previous page
   */
  previousPage(): void {
    if (this.pagination?.hasPrevPage) {
      this.onPageChange(this.currentPage - 1);
    }
  }

  /**
   * Get formatted amount with currency
   */
  formatAmount(amount: number): string {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * Get status badge class
   */
  getStatusClass(isFullyPayable: boolean): string {
    return isFullyPayable ? 'status-payable' : 'status-partial';
  }

  /**
   * Get visible page numbers for pagination
   */
  getVisiblePages(): number[] {
    if (!this.pagination) return [];
    
    const pages: number[] = [];
    const currentPage = this.pagination.currentPage;
    const totalPages = this.pagination.totalPages;
    
    // Show pages around current page
    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);
    
    for (let i = startPage; i <= endPage; i++) {
      if (i !== 1 && i !== totalPages) {
        pages.push(i);
      }
    }
    
    return pages;
  }

  /**
   * Get minimum value (helper for template)
   */
  getMinValue(a: number, b: number): number {
    return Math.min(a, b);
  }
}
