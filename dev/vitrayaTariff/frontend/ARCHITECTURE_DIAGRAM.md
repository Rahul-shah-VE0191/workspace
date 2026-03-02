# Claims List - Architecture Diagram

## Component Architecture Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         ClaimListComponent (View Layer)                  │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  Template: claim-list.component.html              │  │   │
│  │  │  • Header with title & reload button              │  │   │
│  │  │  • Error alerts                                    │  │   │
│  │  │  • Loading spinner                                 │  │   │
│  │  │  • Pagination info bar                             │  │   │
│  │  │  • <app-dynamic-table> component                   │  │   │
│  │  │  • Server-side pagination controls                 │  │   │
│  │  │  • Detail modal                                     │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                          ↕                               │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  Component Logic: claim-list.component.ts         │  │   │
│  │  │  • State management (page, pageSize, loading)     │  │   │
│  │  │  • Event handlers (onPageChange, onRowClick)      │  │   │
│  │  │  • Observable subscriptions                        │  │   │
│  │  │  • Lifecycle hooks (OnInit, OnDestroy)            │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  └───────────────────────┬─────────────────────────────────┘   │
│                          │                                       │
│                          │ Injects & Calls                      │
│                          ↓                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         ClaimListService (Business Logic Layer)         │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  State Management (RxJS BehaviorSubjects)         │  │   │
│  │  │  • claimListSubject                               │  │   │
│  │  │  • paginationSubject                              │  │   │
│  │  │  • loadingSubject                                 │  │   │
│  │  │  • errorSubject                                   │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                          ↕                               │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  Public Observables (Reactive Streams)            │  │   │
│  │  │  • claimList$                                      │  │   │
│  │  │  • pagination$                                     │  │   │
│  │  │  • loading$                                        │  │   │
│  │  │  • error$                                          │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                          ↕                               │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │  API Methods                                       │  │   │
│  │  │  • getClaimList(params)                           │  │   │
│  │  │  • getClaimById(id)                               │  │   │
│  │  │  • clearState()                                   │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  └───────────────────────┬─────────────────────────────────┘   │
│                          │                                       │
│                          │ HTTP Request                         │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API SERVER                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  GET /api/claims?page=1&limit=10&sortBy=...&search=...         │
│  Authorization: Bearer TOKEN                                     │
│                                                                   │
│  Response:                                                        │
│  {                                                                │
│    "status": "success",                                          │
│    "results": 100,                                               │
│    "pagination": {                                               │
│      "currentPage": 1,                                           │
│      "totalPages": 611,                                          │
│      "totalResults": 6109,                                       │
│      "resultsPerPage": 10,                                       │
│      "hasNextPage": true,                                        │
│      "hasPrevPage": false                                        │
│    },                                                            │
│    "data": {                                                     │
│      "claimListItems": [ ... ]                                   │
│    }                                                             │
│  }                                                               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Sequence

```
1. USER ACTION
   ↓
2. Component Method (e.g., onPageChange, reload)
   ↓
3. Service Method Call (getClaimList with params)
   ↓
4. HTTP Request via HttpClient
   ↓
5. Backend API Processing
   ↓
6. HTTP Response
   ↓
7. Service Updates BehaviorSubjects
   ↓
8. Component Observables Receive Updates
   ↓
9. View Re-renders with New Data
   ↓
10. USER SEES UPDATED UI
```

## State Management Flow

```
┌──────────────────────────────────────────────────────┐
│                  Service Layer                        │
│                                                        │
│  BehaviorSubjects (Internal State)                   │
│  ┌──────────────────────────────────────────────┐   │
│  │ claimListSubject: ClaimListItem[]            │   │
│  │ paginationSubject: PaginationMetadata | null │   │
│  │ loadingSubject: boolean                       │   │
│  │ errorSubject: string | null                   │   │
│  └──────────────────────────────────────────────┘   │
│                     ↓                                 │
│  Public Observables (Exposed to Components)          │
│  ┌──────────────────────────────────────────────┐   │
│  │ claimList$ = claimListSubject.asObservable() │   │
│  │ pagination$ = paginationSubject.asObservable()│   │
│  │ loading$ = loadingSubject.asObservable()      │   │
│  │ error$ = errorSubject.asObservable()          │   │
│  └──────────────────────────────────────────────┘   │
└────────────────────┬─────────────────────────────────┘
                     │
                     │ Subscribe
                     ↓
┌──────────────────────────────────────────────────────┐
│               Component Layer                         │
│                                                        │
│  combineLatest([                                      │
│    claimList$,      ──→  Update tableConfig.data     │
│    pagination$,     ──→  Update pagination info      │
│    loading$,        ──→  Show/hide spinner           │
│    error$           ──→  Show/hide error message     │
│  ]).subscribe()                                       │
│                                                        │
└──────────────────────────────────────────────────────┘
```

## Component Interaction

```
┌─────────────────────────────────────────────────────────┐
│                  ClaimListComponent                      │
│                                                           │
│  Properties:                                             │
│  • tableConfig: TableConfig                             │
│  • selectedRow: ClaimListItem | null                    │
│  • isLoading: boolean                                   │
│  • errorMessage: string | null                          │
│  • currentPage: number                                  │
│  • pageSize: number                                     │
│  • pagination: PaginationMetadata | null                │
│                                                           │
│  Methods:                                                │
│  • loadClaimList(params?)        → Fetch data          │
│  • onPageChange(page)            → Navigate pages       │
│  • onPageSizeChange(size)        → Change page size     │
│  • onRowClick(row)               → Show modal           │
│  • closeModal()                  → Hide modal           │
│  • reload()                      → Refresh data         │
│  • nextPage()                    → Go to next page      │
│  • previousPage()                → Go to prev page      │
│  • getVisiblePages()             → Pagination display   │
│  • formatAmount(amount)          → Currency format      │
│                                                           │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ Uses
                 ↓
┌─────────────────────────────────────────────────────────┐
│              DynamicTableComponent                       │
│              (Shared Component)                          │
│                                                           │
│  Input:  [config]="tableConfig"                         │
│  Output: (rowClick)="onRowClick($event)"                │
│                                                           │
│  Features:                                               │
│  • Client-side sorting                                  │
│  • Client-side filtering                                │
│  • Column-level search                                  │
│  • Global search                                        │
│  • Responsive design                                    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## Pagination Architecture

```
┌───────────────────────────────────────────────────────┐
│              DUAL PAGINATION SYSTEM                    │
├───────────────────────────────────────────────────────┤
│                                                         │
│  SERVER-SIDE (Primary)                                │
│  ┌─────────────────────────────────────────────────┐ │
│  │ • Pagination controls in component               │ │
│  │ • Fetches only current page data from API       │ │
│  │ • Reduces network payload                        │ │
│  │ • Handles large datasets efficiently             │ │
│  │                                                   │ │
│  │ Controls:                                         │ │
│  │ - Previous/Next buttons                          │ │
│  │ - Page number buttons                            │ │
│  │ - Page size selector                             │ │
│  │                                                   │ │
│  │ API Parameters:                                   │ │
│  │ - page: Current page number                      │ │
│  │ - limit: Results per page                        │ │
│  └─────────────────────────────────────────────────┘ │
│                                                         │
│  CLIENT-SIDE (Secondary - in Dynamic Table)           │
│  ┌─────────────────────────────────────────────────┐ │
│  │ • Operates on current page data only             │ │
│  │ • Sorting within current page                    │ │
│  │ • Filtering within current page                  │ │
│  │ • Search within current page                     │ │
│  │                                                   │ │
│  │ Note: Does not affect server pagination          │ │
│  └─────────────────────────────────────────────────┘ │
│                                                         │
└───────────────────────────────────────────────────────┘
```

## Authentication Flow

```
┌──────────────┐
│   User       │
│   Login      │
└──────┬───────┘
       │
       ↓
┌──────────────────────────┐
│  LocalStorageService     │
│  stores token            │
└──────┬───────────────────┘
       │
       ↓
┌──────────────────────────┐
│  ClaimListService        │
│  retrieves token         │
│  adds to HTTP headers    │
└──────┬───────────────────┘
       │
       ↓
┌──────────────────────────┐
│  HTTP Request            │
│  Authorization: Bearer   │
│  <token>                 │
└──────┬───────────────────┘
       │
       ↓
┌──────────────────────────┐
│  Backend API             │
│  validates token         │
│  returns data            │
└──────────────────────────┘
```

## Error Handling Flow

```
API Request
    │
    ├─→ Success (200)
    │   ├─→ Update claimListSubject
    │   ├─→ Update paginationSubject
    │   ├─→ Set loadingSubject(false)
    │   └─→ Component displays data
    │
    └─→ Error (4xx, 5xx, Network)
        ├─→ Set errorSubject(message)
        ├─→ Set loadingSubject(false)
        ├─→ Log to console
        └─→ Component displays error alert
            ├─→ User sees error message
            └─→ User can click reload to retry
```

## TypeScript Type Safety

```
┌─────────────────────────────────────────────────┐
│            claim.model.ts                        │
│            (Type Definitions)                    │
├─────────────────────────────────────────────────┤
│                                                   │
│  ClaimListItem          ←─ Individual claim     │
│  PaginationMetadata     ←─ Pagination info      │
│  ClaimListResponse      ←─ API response         │
│  ClaimListQueryParams   ←─ Request params       │
│                                                   │
└────────────┬────────────────────────────────────┘
             │
             │ Used by
             ↓
┌─────────────────────────────────────────────────┐
│         Service & Component                      │
│         (Type-safe operations)                   │
├─────────────────────────────────────────────────┤
│                                                   │
│  • Compile-time type checking                   │
│  • IntelliSense autocomplete                    │
│  • Refactoring safety                           │
│  • Documentation via types                      │
│                                                   │
└─────────────────────────────────────────────────┘
```

## Lifecycle & Memory Management

```
Component Initialize (ngOnInit)
    │
    ├─→ Create destroy$ Subject
    │
    ├─→ Subscribe to service observables
    │   with takeUntil(destroy$)
    │
    └─→ Load initial data
    
Component Active
    │
    ├─→ User interactions
    ├─→ Data updates via observables
    └─→ Automatic view updates
    
Component Destroy (ngOnDestroy)
    │
    ├─→ destroy$.next()
    ├─→ destroy$.complete()
    ├─→ All subscriptions auto-unsubscribe
    └─→ Memory freed (no leaks)
```

---

**This architecture provides:**
- ✅ Separation of concerns
- ✅ Reactive data flow
- ✅ Type safety
- ✅ Memory leak prevention
- ✅ Scalability
- ✅ Testability
- ✅ Maintainability
