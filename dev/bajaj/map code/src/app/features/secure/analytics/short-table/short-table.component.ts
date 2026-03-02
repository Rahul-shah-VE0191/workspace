import { Component, EventEmitter, Input, OnChanges, OnInit, Output, output } from '@angular/core';
interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}
@Component({
  selector: 'app-short-table',
  templateUrl: './short-table.component.html',
  styleUrl: './short-table.component.css'
})
export class ShortTableComponent implements OnInit , OnChanges {
  @Input() columns: string[] = []; // column keys: ['id', 'name', 'email']
  @Input() data: any = [];       // array of objects
  @Input() pageSize: number = 5;   // default page size
  @Input() showTable: boolean = true; // show/hide flag
 @Output() toggleTable = new EventEmitter<void>();
   @Input() tableTitle: string = '';   // default table title
  sortedColumn: string = '';
    @Output() claimDetails = new EventEmitter<string>();

  sortDirection: 'asc' | 'desc' = 'asc';
  currentPage: number = 1;
  pagedData: any[] = [];
showAllKeys = false;
columnsKeys: string[] = [];
@Input() isShowPagination: boolean = false;
  ngOnInit(): void {
      this.columnsKeys = Object.keys(this.data[0]);
  }
  ngOnChanges(): void {
    this.currentPage = 1; // reset page when data changes
    this.updatePagedData();
  }

  sort(column: string) {
    if (this.sortedColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortedColumn = column;
      this.sortDirection = 'asc';
    }

    this.data.sort((a: any, b: any) => {
      if (a[column] < b[column]) return this.sortDirection === 'asc' ? -1 : 1;
      if (a[column] > b[column]) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.updatePagedData();
  }

  updatePagedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.data.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.updatePagedData();
  }

  totalPages() {
    return Math.ceil(this.data.length / this.pageSize);
  }

  get visibleKeys() {
  return this.showAllKeys ? this.columnsKeys : this.columnsKeys.slice(0, 3);
}

toggleKeys() {
  this.toggleTable.emit();
  this.showAllKeys = !this.showAllKeys;
}


routeClaimDetails(claimDetail: any) {
  if(claimDetail.id) {
    this.claimDetails.emit(claimDetail.id);
  }
}

}