import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges} from '@angular/core';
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

    @Output() onRowClick = new EventEmitter<{ claimDetail: any, index: number }>();
    @Output() onFetchData = new EventEmitter<any>();

    @Output() pageChange = new EventEmitter<{ pageIndex: number, pageSize: number }>();
    @Output() onActionClick = new EventEmitter<{ row: any, action: string }>();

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


    constructor(private datePipe: DatePipe,private sharedservice : SharedService) {
    }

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

    // getCustomClass(fieldName: string, row: any): string {
    //     return row[fieldName] ? row[fieldName] : '';
    // }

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
        // this.selectedClaimIndex = index;
    }


    copyToClipboard(content: string) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(content).then(() => {
            }).catch(err => {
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

    // Check if subtable for a row is open
    isSubtableOpen(index: number): boolean {
        return this.openSubtables.has(index);
    }

    isAmount(value: any): boolean {
        return !isNaN(value) && value !== null && value !== '';
    }

    ngOnDestroy(): void {
    }
}
