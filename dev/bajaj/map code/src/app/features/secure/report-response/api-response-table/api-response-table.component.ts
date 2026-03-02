import { Component, OnInit } from '@angular/core';
import { ResponseLogService } from '../../../../core/services/responseLog/response-log.service';
import { Subject, takeUntil } from 'rxjs';
import { RestAPIResponse } from '../../../../core/models/response/rest-api-response';
import { LoaderService } from '../../../../core/services/loader.service';
import { AlertService } from '../../../../core/services/alert.service';

@Component({
  selector: 'app-api-response-table',
  templateUrl: './api-response-table.component.html',
  styleUrl: './api-response-table.component.css'
})
export class ApiResponseTableComponent implements OnInit {
  data: any = [];
  sortColumn = '';
  isRefreshTable: boolean = false;
  private ngUnsubscribe = new Subject<void>();
  constructor(private responseLogService: ResponseLogService,
    private loaderService: LoaderService, private alertService: AlertService,
  ) { }

  ngOnInit(): void {
    // this.data = this.data.map((item: any) => ({
    //   ...item,
    //   request: item.request ? item.request : null,
    //   response: item.response ? item.response : null
    // }));
  }

  sortDirection: { [key: string]: 'asc' | 'desc' } = {};

  onSearch(filters: any) {
    this.fetchData(filters.claimPortalId, filters.entity, filters.fetchHistory);
  }



  sortTable(column: string) {
    this.loaderService.show('Sorting Details...');
    this.isRefreshTable = false;

    this.sortColumn = column; // <-- track active column

    const direction = this.sortDirection[column] === 'desc' ? 'asc' : 'desc';
    this.sortDirection[column] = direction;

    setTimeout(() => {
      this.data.sort((a: any, b: any) => {
        const valueA = this.parseDateIfNeeded(a[column]);
        const valueB = this.parseDateIfNeeded(b[column]);

        if (valueA < valueB) return direction === 'asc' ? -1 : 1;
        if (valueA > valueB) return direction === 'asc' ? 1 : -1;
        return 0;
      });

      this.loaderService.hide();
      this.isRefreshTable = true;
    }, 0);
  }

  parseDateIfNeeded(value: any): any {
    if (!value) return '';

    // Try parsing the custom format "Mon Nov 10 13:49:24 UTC 2025"
    const parsed = Date.parse(value);

    if (!isNaN(parsed)) {
      return parsed; // return timestamp
    }

    return value.toString().toLowerCase(); // default string sorting
  }

  parseRequest(requestStr: string): any {
    try {
      // Convert the custom format to JSON
      const jsonStr = requestStr
        .replace(/=/g, ':')
        .replace(/([a-zA-Z_][a-zA-Z0-9_]*)/g, '"$1"')
        .replace(/"\{/g, '{')
        .replace(/\}"/g, '}')
        .replace(/"\[/g, '[')
        .replace(/\]"/g, ']');

      return JSON.parse(jsonStr);
    } catch (e) {
      // If parsing fails, create a manual object
      return this.manualParse(requestStr);
    }
  }

  parseResponse(responseStr: string): any {
    return this.parseRequest(responseStr);
  }

  // Manual parser for the custom format
  private manualParse(str: string): any {
    const obj: any = {};

    // Remove outer braces
    str = str.trim().replace(/^\{/, '').replace(/\}$/, '');

    // Split by comma, but be careful with nested structures
    const pairs = this.splitByComma(str);

    pairs.forEach(pair => {
      const eqIndex = pair.indexOf('=');
      if (eqIndex > 0) {
        const key = pair.substring(0, eqIndex).trim();
        let value = pair.substring(eqIndex + 1).trim();

        // Parse value
        if (value === 'true') {
          obj[key] = true;
        } else if (value === 'false') {
          obj[key] = false;
        } else if (value === 'null') {
          obj[key] = null;
        } else if (!isNaN(Number(value)) && value !== '') {
          obj[key] = Number(value);
        } else if (value.startsWith('[') && value.endsWith(']')) {
          obj[key] = value; // Keep arrays as strings for now
        } else {
          obj[key] = value;
        }
      }
    });

    return obj;
  }

  private splitByComma(str: string): string[] {
    const result: string[] = [];
    let current = '';
    let depth = 0;
    let inBrackets = false;

    for (let i = 0; i < str.length; i++) {
      const char = str[i];

      if (char === '[') {
        inBrackets = true;
        depth++;
      } else if (char === ']') {
        depth--;
        if (depth === 0) inBrackets = false;
      }

      if (char === ',' && depth === 0 && !inBrackets) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      result.push(current.trim());
    }

    return result;
  }



  fetchData(claimDataId: string, module: string, fetchHistory: boolean): void {

    this.loaderService.show('Fetching Claim Response Details...');
    this.responseLogService.getResponseLogList(claimDataId, module, fetchHistory).pipe(takeUntil(this.ngUnsubscribe)).subscribe(
      {
        next: (response: RestAPIResponse<any>) => {
          this.data = response;
          this.alertService.success((response.message), this.alertService.options);
          this.isRefreshTable = true;
          this.loaderService.hide();
        },
        error: (error: any) => {
          this.alertService.success((error), this.alertService.options);
        },
        complete: () => {
          this.loaderService.hide();
          console.log('Data fetched successfully');
        }

      }
    );

  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}