// data.service.ts
import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  readonly claimData = signal<any | null>(null);
  private claimDetailsSubject = new BehaviorSubject<any>(null);
  claimDetails$ = this.claimDetailsSubject.asObservable();

  private claimListsEndStartData = new BehaviorSubject<any>(null);
  claimListData$ = this.claimListsEndStartData.asObservable();

  private pageChangeSubject = new BehaviorSubject<{ pageIndex: number, pageSize: number }>({ pageIndex: 0, pageSize: 10 });
  pageChange$ = this.pageChangeSubject.asObservable();

  setClaimDetails(data: any) {
    this.claimDetailsSubject.next(data);
  }

  getClaimDetailsData() {
    return this.claimDetails$;
  }

  updatePageData(pageData: { pageIndex: number, pageSize: number }) {
    // Update the subject with new page data
    this.pageChangeSubject.next(pageData);
  }

  setClaimStartDataEndData(data: any) {
    this.claimListsEndStartData.next(data);
  }

  getClaimDataSet() {
    return this.claimListData$;
  }

  setClaimData(data: any) {
    this.claimData.set(data);
  }

  searchByKeys(data: any, searchTerm: string, keys: string[]) {
    const term = searchTerm.toLowerCase();
    return data.filter((item: any) =>
      keys.some(key =>
        item[key]?.toString().toLowerCase().includes(term)
      )
    );
  }


}
