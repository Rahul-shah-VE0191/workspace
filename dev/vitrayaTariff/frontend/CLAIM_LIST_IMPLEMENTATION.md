# Claim List Implementation Guide

## Overview
This document describes the complete implementation of the Claims List feature with proper Angular architecture, including pagination, filtering, and dynamic table integration.

## Architecture

### File Structure
```
src/app/
├── core/
│   ├── models/
│   │   └── claim.model.ts          # TypeScript interfaces for claim data
│   └── services/
│       └── claim/
│           └── claim-list.service.ts  # Service for API calls and state management
└── features/
    └── claim/
        └── claim-list/
            ├── claim-list.component.ts      # Component logic
            ├── claim-list.component.html    # Template
            └── claim-list.component.scss    # Styles
```

## Implementation Details

### 1. Data Models (`claim.model.ts`)

Defines TypeScript interfaces for:
- **ClaimListItem**: Individual claim record structure
- **PaginationMetadata**: Server-side pagination information
- **ClaimListResponse**: API response wrapper
- **ClaimListQueryParams**: Query parameters for API requests

### 2. Service Layer (`claim-list.service.ts`)

#### Features:
- ✅ RESTful API integration with HttpClient
- ✅ Authentication token management via LocalStorageService
- ✅ State management using RxJS BehaviorSubjects
- ✅ Reactive observables for component subscriptions
- ✅ Error handling and loading states
- ✅ Pagination and filtering support

#### Key Methods:

**`getClaimList(params: ClaimListQueryParams)`**
- Fetches paginated claim list from API
- Builds HTTP query parameters dynamically
- Updates internal state (claim list, pagination, loading, error)
- Returns Observable<ClaimListResponse>

**`getClaimById(id: string)`**
- Fetches single claim by ID
- Returns Observable<ClaimListItem>

**Public Observables:**
- `claimList$` - Current claim list
- `pagination$` - Pagination metadata
- `loading$` - Loading state
- `error$` - Error messages

### 3. Component (`claim-list.component.ts`)

#### Features:
- ✅ OnInit/OnDestroy lifecycle hooks
- ✅ RxJS subscription management with `takeUntil`
- ✅ Reactive state updates via service observables
- ✅ Dynamic table configuration
- ✅ Server-side pagination controls
- ✅ Row click handling with modal details
- ✅ Page size change support
- ✅ Reload functionality

#### Key Methods:

**`loadClaimList(params?)`**
- Calls service to fetch data
- Supports custom query parameters
- Handles errors with user-friendly messages

**`onPageChange(page)` / `nextPage()` / `previousPage()`**
- Navigation between pages
- Updates current page and reloads data

**`onPageSizeChange(newPageSize)`**
- Changes items per page
- Resets to page 1 and reloads

**`onRowClick(row)`**
- Opens modal with detailed view
- Can be extended to navigate to detail page

### 4. Template (`claim-list.component.html`)

#### Structure:
1. **Header Section**
   - Page title and subtitle
   - Reload button

2. **Error Alert**
   - Displays error messages
   - Dismissible

3. **Loading State**
   - Spinner animation
   - Loading message

4. **Pagination Info**
   - Shows result range (e.g., "Showing 1 to 10 of 100")
   - Current page indicator

5. **Dynamic Table**
   - Integrates `app-dynamic-table` component
   - Client-side sorting and filtering
   - Row click events

6. **Server-side Pagination Controls**
   - Previous/Next buttons
   - Page number buttons with ellipsis
   - Page size selector

7. **Details Modal**
   - Full claim information display
   - Formatted amounts with currency
   - Status badges (payable, matched, etc.)

### 5. Styles (`claim-list.component.scss`)

#### Features:
- Modern card-based design
- Smooth animations (fade, slide, spin)
- Responsive layout (mobile-friendly)
- Accessible buttons and controls
- Status badges (success, warning, danger)
- Loading spinner
- Modal overlay with backdrop

## API Integration

### Endpoint
```
GET ${environment.apiUrl}/claims
```

### Query Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Current page number (1-indexed) |
| limit | number | Results per page (5, 10, 25, 50, 100) |
| sortBy | string | Field to sort by |
| sortOrder | 'asc' \| 'desc' | Sort direction |
| search | string | Global search term |
| filters | object | Custom field filters |

### Expected Response Format
```json
{
  "status": "success",
  "results": 100,
  "pagination": {
    "currentPage": 1,
    "totalPages": 611,
    "totalResults": 6109,
    "resultsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": {
    "claimListItems": [...]
  }
}
```

## Configuration

### Environment Setup
Update `src/environments/environment.ts`:
```typescript
export const environment = {
  apiUrl: 'http://localhost:3000/api',  // Your API base URL
  // ... other config
};
```

### API Endpoint Configuration
If your endpoint is different, update in `claim-list.service.ts`:
```typescript
private readonly apiUrl = `${environment.apiUrl}/your-endpoint`;
```

## Usage

### Basic Usage
```typescript
// In route configuration
{
  path: 'claims',
  component: ClaimListComponent
}
```

### Customization

**Changing Table Columns:**
Edit `tableConfig.columns` in component:
```typescript
tableConfig: TableConfig = {
  columns: [
    { key: 'field_name', label: 'Display Label', sortable: true, filterable: true, type: 'text' },
    // Add or remove columns
  ],
  // ...
};
```

**Changing Default Page Size:**
```typescript
pageSize = 25;  // Default is 10
```

**Adding Custom Filters:**
```typescript
loadClaimList({
  filters: {
    status: 'active',
    category: 'medical'
  }
});
```

## Features

### ✅ Implemented
- Server-side pagination
- Dynamic table with sorting and filtering
- Loading states and error handling
- Responsive design
- Detail modal view
- Reload functionality
- Page size selection
- Currency formatting (₹)
- Status badges

### 🔄 Potential Enhancements
- Advanced search with multiple fields
- Export to CSV/Excel
- Bulk actions (select multiple rows)
- Inline editing
- Column visibility toggle
- Saved filters/preferences
- Real-time updates via WebSocket
- Print view

## Testing

### Manual Testing Checklist
- [ ] Page loads and displays claims
- [ ] Pagination works (next, previous, page numbers)
- [ ] Page size selector changes results
- [ ] Loading spinner appears during data fetch
- [ ] Error messages display correctly
- [ ] Row click opens modal
- [ ] Modal displays all claim details
- [ ] Reload button refreshes data
- [ ] Responsive on mobile devices

### API Testing
```bash
# Test endpoint with curl
curl -X GET "http://localhost:3000/api/claims?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Troubleshooting

### Issue: No data displayed
**Solution:** 
1. Check browser console for errors
2. Verify API endpoint is correct
3. Ensure authentication token is valid
4. Check network tab for API response

### Issue: Pagination not working
**Solution:**
1. Verify API returns pagination metadata
2. Check pagination object structure matches PaginationMetadata interface
3. Ensure page parameters are passed correctly

### Issue: TypeScript errors
**Solution:**
1. Run `npm install` to ensure all dependencies are installed
2. Check that path aliases (@app, @environments) are configured in `tsconfig.json`
3. Restart Angular language service in VS Code

## Dependencies

Required packages (should be in package.json):
- `@angular/common`
- `@angular/core`
- `@angular/common/http`
- `rxjs`

## Best Practices

1. **Memory Management**: Always unsubscribe from observables using `takeUntil(destroy$)`
2. **Error Handling**: Display user-friendly error messages
3. **Loading States**: Show loading indicators during API calls
4. **Type Safety**: Use TypeScript interfaces for all data structures
5. **Separation of Concerns**: Keep business logic in services, not components
6. **Reactive Programming**: Use RxJS observables for async operations
7. **Code Reusability**: Dynamic table component can be reused across features

## Support

For issues or questions:
1. Check this documentation
2. Review Angular official documentation
3. Check the service logs for API errors
4. Contact the development team

---

**Last Updated:** January 29, 2026
**Version:** 1.0.0
