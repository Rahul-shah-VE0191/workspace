import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { 
  ClaimListResponse, 
  ClaimListItem, 
  ClaimListQueryParams,
  PaginationMetadata 
} from '@app/core/models/claim.model';
import { LocalStorageService } from '../local-storage.service';

/**
 * ClaimListService
 * Service to handle claim list API operations with pagination and filtering
 */
@Injectable({
  providedIn: 'root'
})
export class ClaimListService {
  private readonly apiUrl = `${environment.apiUrl}/claim-list`; // Adjust endpoint as needed
  
  // State management with BehaviorSubject
  private claimListSubject = new BehaviorSubject<ClaimListItem[]>([]);
  private paginationSubject = new BehaviorSubject<PaginationMetadata | null>(null);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  // Public observables
  public claimList$ = this.claimListSubject.asObservable();
  public pagination$ = this.paginationSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor(
    private http: HttpClient,
    private localStorageService: LocalStorageService
  ) {}

  /**
   * Get claim list with pagination and filters
   */
  getClaimList(params: ClaimListQueryParams = {}): Observable<ClaimListResponse> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Build HTTP params
    let httpParams = new HttpParams();
    
    if (params.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    
    if (params.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }
    
    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }
    
    if (params.sortOrder) {
      httpParams = httpParams.set('sortOrder', params.sortOrder);
    }
    
    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }

    // Add custom filters if any
    if (params.filters) {
      Object.keys(params.filters).forEach(key => {
        if (params.filters![key]) {
          httpParams = httpParams.set(key, params.filters![key]);
        }
      });
    }

    const token = this.localStorageService.getToken();
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    return this.http.get<ClaimListResponse>(this.apiUrl, { 
      params: httpParams,
      headers 
    }).pipe(
      tap(response => {
        this.claimListSubject.next(response.data.claimListItems);
        this.paginationSubject.next(response.pagination);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = error.error?.message || 'Failed to fetch claim list';
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        console.error('Error fetching claim list:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get a single claim item by ID
   */
  getClaimById(id: string): Observable<ClaimListItem> {
    const token = this.localStorageService.getToken();
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    return this.http.get<{data: ClaimListItem}>(`${this.apiUrl}/${id}`, { headers }).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('Error fetching claim:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Clear current state
   */
  clearState(): void {
    this.claimListSubject.next([]);
    this.paginationSubject.next(null);
    this.errorSubject.next(null);
  }

  /**
   * Get current claim list value
   */
  getCurrentClaimList(): ClaimListItem[] {
    return this.claimListSubject.value;
  }

  /**
   * Get current pagination value
   */
  getCurrentPagination(): PaginationMetadata | null {
    return this.paginationSubject.value;
  }
}
