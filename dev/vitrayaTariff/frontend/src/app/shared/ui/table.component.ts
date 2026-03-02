import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-container">
      <div class="table-wrapper">
        <table class="table">
          <thead class="table-head">
            <tr>
              <th 
                *ngFor="let column of columns" 
                [class]="getHeaderClasses(column)"
                [style.width]="column.width"
                (click)="onSort(column)">
                {{ column.label }}
                <span class="sort-indicator" *ngIf="column.sortable">
                  <span [class]="getSortIcon(column)">↕</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody class="table-body">
            <tr *ngFor="let row of data; index as i" class="table-row">
              <td *ngFor="let column of columns" class="table-cell">
                <ng-container [ngSwitch]="true">
                  <span *ngSwitchCase="hasTemplate(column.key)">
                    <ng-content [select]="'[slot=' + column.key + ']'"></ng-content>
                  </span>
                  <span *ngSwitchDefault>
                    {{ getValue(row, column.key) }}
                  </span>
                </ng-container>
              </td>
            </tr>
            <tr *ngIf="data.length === 0" class="empty-row">
              <td [attr.colspan]="columns.length" class="empty-cell">
                {{ emptyMessage }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="table-pagination" *ngIf="showPagination && totalItems > pageSize">
        <div class="pagination-info">
          Showing {{ getStartItem() }} to {{ getEndItem() }} of {{ totalItems }} entries
        </div>
        <div class="pagination-controls">
          <button 
            class="pagination-btn"
            [disabled]="currentPage === 1"
            (click)="goToPage(currentPage - 1)">
            Previous
          </button>
          
          <span class="page-numbers">
            <button 
              *ngFor="let page of getVisiblePages()"
              class="page-btn"
              [class.active]="page === currentPage"
              (click)="goToPage(page)">
              {{ page }}
            </button>
          </span>
          
          <button 
            class="pagination-btn"
            [disabled]="currentPage === totalPages"
            (click)="goToPage(currentPage + 1)">
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    
    .table-wrapper {
      overflow-x: auto;
    }
    
    .table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .table-head {
      background-color: #f8fafc;
    }
    
    .table-head th {
      padding: 16px;
      text-align: left;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
      position: relative;
    }
    
    .sortable {
      cursor: pointer;
      user-select: none;
    }
    
    .sortable:hover {
      background-color: #f1f5f9;
    }
    
    .sort-indicator {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 12px;
      opacity: 0.5;
    }
    
    .sort-asc {
      opacity: 1;
      transform: translateY(-50%) rotate(180deg);
    }
    
    .sort-desc {
      opacity: 1;
    }
    
    .table-body .table-row {
      transition: background-color 0.2s ease;
    }
    
    .table-body .table-row:hover {
      background-color: #f9fafb;
    }
    
    .table-cell {
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      color: #374151;
    }
    
    .empty-row {
      height: 100px;
    }
    
    .empty-cell {
      text-align: center;
      color: #9ca3af;
      font-style: italic;
    }
    
    .table-pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-top: 1px solid #e5e7eb;
      background-color: #f8fafc;
    }
    
    .pagination-info {
      color: #6b7280;
      font-size: 14px;
    }
    
    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .pagination-btn, .page-btn {
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      background: white;
      color: #374151;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .pagination-btn:hover:not(:disabled), .page-btn:hover {
      background-color: #f3f4f6;
      border-color: #9ca3af;
    }
    
    .pagination-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .page-btn.active {
      background-color: #1976d2;
      color: white;
      border-color: #1976d2;
    }
    
    .page-numbers {
      display: flex;
      gap: 4px;
    }
  `]
})
export class TableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() emptyMessage: string = 'No data available';
  @Input() showPagination: boolean = true;
  @Input() pageSize: number = 10;
  @Input() currentPage: number = 1;
  
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  get totalItems(): number {
    return this.data.length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  getValue(row: any, key: string): any {
    return row[key];
  }

  hasTemplate(key: string): boolean {
    // This would need proper implementation with ContentChildren
    return false;
  }

  getHeaderClasses(column: TableColumn): string {
    let classes = [];
    if (column.sortable) {
      classes.push('sortable');
    }
    return classes.join(' ');
  }

  getSortIcon(column: TableColumn): string {
    if (this.sortColumn === column.key) {
      return this.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc';
    }
    return '';
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;
    
    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }
    
    // Emit sort event or handle sorting logic
  }

  getStartItem(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  getEndItem(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  getVisiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      // Emit page change event
    }
  }
}
