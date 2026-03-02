import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, HostListener} from '@angular/core';
import {MatTooltip} from "@angular/material/tooltip";
import {DatePipe} from "@angular/common";
import {TableData} from "../../../core/models/response/table-data";
import { SharedService } from '../../../core/services/shared.service';

@Component({
    selector: 'app-table',
    templateUrl: './table.component.html',
    styleUrls: ['./table.component.css']
})
export class TableComponent implements OnInit, OnDestroy {
    @Input() columns: TableData[] = [];
    @Input() data: any[] = [];
    @Input() dataSubTabl: any[] = [];
    @Input() totalRecords: number = 0;
    @Input() pageSize: number = 10;
    @Input() currentPage: number = 1;
    @Input() pagingShow: boolean = true;
    @Input() footerData: { [key: string]: any } = {};
    @Input() isEditable: boolean = false;
    @Input() selectedClaim: any = null;
    @Input() selectedClaimIndex: number | null = null;
    @Input() enableRightClick: boolean = true; // New input to enable/disable right-click
    @Input() isAllowRightClickCopy: boolean = false; // New input to allow/disallow copy option in context menu
    @Output() onRowClick = new EventEmitter<{ claimDetail: any, index: number }>();
    @Output() onFetchData = new EventEmitter<any>();
    @Output() pageChange = new EventEmitter<{ pageIndex: number, pageSize: number }>();
    @Output() onActionClick = new EventEmitter<{ row: any, action: string }>();
    @Output() onOpenInNewTab = new EventEmitter<{ row: any, index: number }>(); // New output event

    selectedPageSize: number = 100;
    sortField: string = '';
    sortDirection: string = 'asc';
    searchTerm: string = '';
    selectedColumns: TableData[] = [];
    filteredData: any[] = [];
    filteredSubTableData: any[] = [];
    private myService: any;
    searchColumn: string | null = null;
    tablePagingShowHide: boolean = true;

    responsePopUp = false;
    openSubtables: Set<number> = new Set();
    roundAmount!: (value: number) => number;

    // Context menu properties
    contextMenuVisible = false;
    contextMenuX = 0;
    contextMenuY = 0;
    contextMenuRow: any = null;
    contextMenuIndex: number = -1;

    constructor(private datePipe: DatePipe, private sharedservice: SharedService) {}

    ngOnInit(): void {
        this.roundAmount = this.sharedservice.roundAmount;
        this.selectedColumns = [...this.columns];
        this.selectedPageSize = this.pageSize;
        if (this.data && this.data.length > 0) {
            this.filteredData = [...this.data];
        }        
        if (this.dataSubTabl && this.dataSubTabl.length > 0) {
            this.filteredSubTableData = [...this.dataSubTabl];
        }
        this.tablePagingShowHide = this.pagingShow;
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['data'] && changes['data'].currentValue) {
            this.filteredData = [...changes['data'].currentValue];
        }
    }

    // Handle right-click on table row
    onRowRightClick(event: MouseEvent, row: any, index: number): void {
        if (!this.enableRightClick) return;
        
        event.preventDefault();
        event.stopPropagation();
        
        this.contextMenuVisible = true;
        this.contextMenuX = event.clientX;
        this.contextMenuY = event.clientY;
        this.contextMenuRow = row;
        this.contextMenuIndex = index;
        
        // Add some padding to ensure context menu doesn't go off screen
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const menuWidth = 200; // Approximate width of context menu
        const menuHeight = 100; // Approximate height of context menu
        
        if (this.contextMenuX + menuWidth > windowWidth) {
            this.contextMenuX = windowWidth - menuWidth - 10;
        }
        
        if (this.contextMenuY + menuHeight > windowHeight) {
            this.contextMenuY = windowHeight - menuHeight - 10;
        }
    }

    // Handle context menu actions
    onContextMenuAction(action: string): void {
        switch (action) {
            case 'openNewTab':
                this.openInNewTab();
                break;
            case 'viewDetails':
                this.viewRowDetails();
                break;
            case 'copyRow':
                this.copyRowData();
                break;
            default:
                break;
        }
        this.hideContextMenu();
    }

    // Open row in new tab
    openInNewTab(): void {
        if (this.contextMenuRow && this.contextMenuIndex >= 0) {
            // Emit event to parent component
            this.onOpenInNewTab.emit({
                row: this.contextMenuRow,
                index: this.contextMenuIndex
            });
            
            // Alternative: If you have a specific route for the row details
            // You can construct the URL and open it
            // const url = this.constructRowUrl(this.contextMenuRow);
            // window.open(url, '_blank');
        }
    }

    // View row details (same as regular click)
    viewRowDetails(): void {
        if (this.contextMenuRow && this.contextMenuIndex >= 0) {
            this.rowClicked(this.contextMenuRow, this.contextMenuIndex);
        }
    }

    // Copy row data to clipboard
    copyRowData(): void {
        if (this.contextMenuRow) {
            const rowData = JSON.stringify(this.contextMenuRow, null, 2);
            this.copyToClipboard(rowData);
        }
    }

    // Hide context menu
    hideContextMenu(): void {
        this.contextMenuVisible = false;
        this.contextMenuRow = null;
        this.contextMenuIndex = -1;
    }

    // Listen for clicks outside context menu to hide it
    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (this.contextMenuVisible) {
            const target = event.target as HTMLElement;
            if (!target.closest('.context-menu')) {
                this.hideContextMenu();
            }
        }
    }

    // Listen for escape key to hide context menu
    @HostListener('document:keydown.escape')
    onEscapeKey(): void {
        if (this.contextMenuVisible) {
            this.hideContextMenu();
        }
    }

    // Prevent context menu on the table container
    @HostListener('contextmenu', ['$event'])
    onTableContextMenu(event: MouseEvent): void {
        // Only prevent default if right-click is on the table but not on a row
        const target = event.target as HTMLElement;
        if (!target.closest('tr[data-row]')) {
            event.preventDefault();
        }
    }

    // Helper method to construct URL for opening in new tab
    private constructRowUrl(row: any): string {
        // Customize this based on your routing structure
        // Example: return `/claim-details/${row.id}`;
        return `/claim-details/${row.id || row.claimId || row.intimationNumber}`;
    }

    // Existing methods remain the same...
    onSort(field: string) {
        this.sortField = field;
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        this.filteredData.sort((a: any, b: any) => {
            let valueA = this.getNestedValue(a, field);
            let valueB = this.getNestedValue(b, field);

            if (!isNaN(valueA) && !isNaN(valueB)) {
                valueA = Number(valueA);
                valueB = Number(valueB);
            }
            if (valueA < valueB) {
                return this.sortDirection === 'asc' ? -1 : 1;
            }
            if (valueA < valueB) {
                return this.sortDirection === 'asc' ? -1 : 1;
            }
            if (valueA > valueB) {
                return this.sortDirection === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }

    onPageSizeChange(newPageSize: number): void {
        this.pageSize = newPageSize;
        this.pageChange.emit({pageIndex: 1, pageSize: newPageSize});
    }

    onPageChange(page: number): void {
        if (page >= 1 && page <= Math.ceil(this.totalRecords / this.pageSize)) {
            this.currentPage = page;
            this.pageChange.emit({pageIndex: this.currentPage, pageSize: this.pageSize});
            this.fetchData();
        }
    }

    fetchData(): void {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        this.filteredData = this.data.slice(startIndex, endIndex);
    }

    onSearchBoxOpen(columnField: string) {
        this.searchColumn = this.searchColumn === columnField ? null : columnField;
    }

    onSearch(event: Event, field: string): void {
        const value = (event.target as HTMLInputElement).value.toLowerCase();
        this.filteredData = this.data.filter(row => {
            let cellValue = row[field]?.toString().toLowerCase() || '';
            const column = this.columns.find(col => col.field === field);
            if (column && column.type === 'date') {
                cellValue = this.datePipe.transform(row[field], 'dd-MM-yyyy')?.toLowerCase() || '';
            }
            return cellValue.includes(value);
        });
    }

    getNestedValue(row: any, field: string): any {
        return field.split('.').reduce((prev, curr) => prev ? prev[curr] : null, row);
    }

    handleLinkClick(event: MouseEvent, tooltip: MatTooltip): void {
        event.stopPropagation();
        tooltip.show();
    }

    getClaimStatusDescription(status: string): { description: string, className: string } {
        const statusMap = {
            'ENHANCEMENT_REQ_RECEIVED': {description: 'Claim Received', className: 'received'},
            'ENHANCEMENT_IN_PROGRESS': {description: 'Claim Processing', className: 'inProgress'},
            'ENHANCEMENT_SUCCESSFUL': {description: 'Claim Pushed', className: 'success'},
            'ENHANCEMENT_COMPLETED': {description: 'Claim Processed', className: 'completed'},
            'ENHANCEMENT_FAILED': {description: 'Manual', className: 'failed'}
        };

        return statusMap[status as keyof typeof statusMap] || {description: 'Unknown Status', className: 'unknown'};
    }

    getCustomHtml(htmlValue: string, row: any): string {
        return htmlValue.replace(/\{\{(.*?)}}/g, (_, expr) => {
            if (expr.trim() === 'status') {
                const statusInfo = this.getClaimStatusDescription(row[expr.trim()]);
                row['statusClass'] = statusInfo.className;
                return statusInfo.description;
            }

            return this.getValueFromRow(expr.trim(), row);
        });
    }

    getCustomClass(fieldName: string, row: any): string {
        if (fieldName === 'status') {
            return row['statusClass'] || '';
        }
        return row[fieldName] ? row[fieldName] : '';
    }

    getValueFromRow(field: string, row: any): string {
        return row[field] || '';
    }

    rowClicked(row: any, index: number): void {
        this.onRowClick.emit({claimDetail: row, index});
    }

    copyToClipboard(content: string) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(content).then(() => {
                console.log('Content copied to clipboard');
            }).catch(err => {
                console.error('Failed to copy content: ', err);
            });
        } else {
            const textarea = document.createElement('textarea');
            textarea.value = content;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }
    }

    showPopup() {
        this.responsePopUp = true;
    }

    closeSideMenuPopUp() {
        this.responsePopUp = false;
    }

    collapsedStates: boolean[] = [];

    toggleCollapse(index: number) {
        this.collapsedStates[index] = !this.collapsedStates[index];
        if (this.openSubtables.has(index)) {
            this.openSubtables.delete(index);
        } else {
            this.openSubtables.add(index);
        }
    }

    isSubtableOpen(index: number): boolean {
        return this.openSubtables.has(index);
    }

    isAmount(value: any): boolean {
        return !isNaN(value) && value !== null && value !== '';
    }

    ngOnDestroy(): void {
        // Cleanup if needed
    }
}