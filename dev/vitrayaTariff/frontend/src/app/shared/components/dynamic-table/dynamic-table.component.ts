import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  type?: 'text' | 'number' | 'date' | 'boolean';
}

export interface TableConfig {
  columns: TableColumn[];
  data: any[];
  pageSize?: number;
  pageSizeOptions?: number[];
  showSearch?: boolean;
  showColumnFilters?: boolean;
}
@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dynamic-table.component.html',
  styleUrl: './dynamic-table.component.scss'
})
export class DynamicTableComponent implements OnInit {
@Input() config!: TableConfig;
  @Output() rowClick = new EventEmitter<any>();

  // Table state
  filteredData: any[] = [];
  displayedData: any[] = [];
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  
  // Search and filter
  globalSearch = '';
  columnFilters: { [key: string]: string } = {};
  
  // Sorting
  sortColumn: string | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // UI state
  showColumnFiltersRow = false;

  ngOnInit() {
    if (this.config) {
      this.pageSize = this.config.pageSize || 10;
      this.filteredData = [...this.config.data];
      this.updateDisplayedData();
    }
  }

  ngOnChanges() {
    if (this.config) {
      this.filteredData = [...this.config.data];
      this.applyFilters();
    }
  }

  // Search functionality
  onGlobalSearchChange() {
    this.applyFilters();
  }

  onColumnFilterChange(column: string) {
    this.applyFilters();
  }

  applyFilters() {
    let data = [...this.config.data];

    // Apply global search
    if (this.globalSearch.trim()) {
      const searchTerm = this.globalSearch.toLowerCase();
      data = data.filter(row => 
        this.config.columns.some(col => {
          const value = this.getNestedValue(row, col.key);
          return value?.toString().toLowerCase().includes(searchTerm);
        })
      );
    }

    // Apply column filters
    Object.keys(this.columnFilters).forEach(key => {
      const filterValue = this.columnFilters[key];
      if (filterValue && filterValue.trim()) {
        const searchTerm = filterValue.toLowerCase();
        data = data.filter(row => {
          const value = this.getNestedValue(row, key);
          return value?.toString().toLowerCase().includes(searchTerm);
        });
      }
    });

    this.filteredData = data;
    this.currentPage = 1;
    this.updateDisplayedData();
  }

  // Sorting functionality
  sortBy(column: TableColumn) {
    if (!column.sortable) return;

    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }

    this.filteredData.sort((a, b) => {
      const aValue = this.getNestedValue(a, column.key);
      const bValue = this.getNestedValue(b, column.key);

      let comparison = 0;
      
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (column.type === 'number') {
        comparison = Number(aValue) - Number(bValue);
      } else if (column.type === 'date') {
        comparison = new Date(aValue).getTime() - new Date(bValue).getTime();
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });

    this.updateDisplayedData();
  }

  // Pagination
  updateDisplayedData() {
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedData = this.filteredData.slice(startIndex, endIndex);
  }

  onPageSizeChange() {
    this.currentPage = 1;
    this.updateDisplayedData();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updateDisplayedData();
    }
  }

  getPaginationArray(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  // Row click handler
  onRowClick(row: any) {
    this.rowClick.emit(row);
  }

  // Toggle column filters
  toggleColumnFilters() {
    this.showColumnFiltersRow = !this.showColumnFiltersRow;
  }

  clearAllFilters() {
    this.globalSearch = '';
    this.columnFilters = {};
    this.applyFilters();
  }

  // Utility function to get nested object values
  getNestedValue(obj: any, key: string): any {
    return key.split('.').reduce((o, k) => (o || {})[k], obj);
  }

  // Get sort icon
  getSortIcon(column: TableColumn): string {
    if (!column.sortable || this.sortColumn !== column.key) {
      return '⇅';
    }
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  hasColumnFilters(): boolean {
    return Object.keys(this.columnFilters).length > 0;
  }

  getMinValue(a: number, b: number): number {
  return Math.min(a, b);
}
}

