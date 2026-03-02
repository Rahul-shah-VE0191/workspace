# Quick Start Guide - Claims List Feature

## 🚀 Getting Started in 5 Minutes

### Step 1: Verify Files Are in Place
All files have been created/updated. Check that these exist:
- ✅ `src/app/core/models/claim.model.ts`
- ✅ `src/app/core/services/claim/claim-list.service.ts`
- ✅ `src/app/features/claim/claim-list/claim-list.component.ts`
- ✅ `src/app/features/claim/claim-list/claim-list.component.html`
- ✅ `src/app/features/claim/claim-list/claim-list.component.scss`

### Step 2: Configure Your API Endpoint

**Option A: Update environment file (Recommended)**
Edit `src/environments/environment.ts`:
```typescript
export const environment = {
  apiUrl: 'http://your-api-url.com/api',  // ← Change this
  // ...
};
```

**Option B: Update service directly**
Edit `src/app/core/services/claim/claim-list.service.ts` line 26:
```typescript
private readonly apiUrl = `${environment.apiUrl}/claims`; // ← Change endpoint if needed
```

### Step 3: Add Route (If Not Already Added)
Edit `src/app/app.routes.ts`:
```typescript
import { ClaimListComponent } from '@app/features/claim/claim-list/claim-list.component';

export const routes: Routes = [
  // ... other routes
  {
    path: 'claims',
    component: ClaimListComponent
  }
];
```

### Step 4: Test with Mock Data (Optional - If Backend Not Ready)

Edit `claim-list.service.ts`, add this import at top:
```typescript
import { of, delay } from 'rxjs';
import { MOCK_CLAIM_LIST_RESPONSE } from './mock-claim-data';
```

Replace the `getClaimList` method temporarily:
```typescript
getClaimList(params: ClaimListQueryParams = {}): Observable<ClaimListResponse> {
  this.loadingSubject.next(true);
  this.errorSubject.next(null);
  
  // Mock data for testing
  return of(MOCK_CLAIM_LIST_RESPONSE).pipe(
    delay(1000),
    tap(response => {
      this.claimListSubject.next(response.data.claimListItems);
      this.paginationSubject.next(response.pagination);
      this.loadingSubject.next(false);
    })
  );
}
```

### Step 5: Run the Application
```bash
ng serve
```

Navigate to: `http://localhost:4200/claims`

## ✅ What You Should See

1. **Header** with "Claims Management" title and reload button
2. **Pagination Info** showing result count
3. **Data Table** with 10 columns of claim data
4. **Pagination Controls** at the bottom
5. **Page Size Selector** (5, 10, 25, 50, 100)

## 🧪 Quick Tests

### Test 1: Data Loading
- [ ] Page loads without errors
- [ ] Data appears in table
- [ ] Loading spinner shows briefly

### Test 2: Pagination
- [ ] Click "Next" button → goes to page 2
- [ ] Click "Previous" button → goes back to page 1
- [ ] Click page number → navigates to that page
- [ ] Page info updates correctly

### Test 3: Page Size
- [ ] Change page size to 25 → shows 25 rows
- [ ] Change to 5 → shows 5 rows
- [ ] Pagination info updates

### Test 4: Row Details
- [ ] Click any row → modal opens
- [ ] Modal shows all claim details
- [ ] Click "Close" or X → modal closes
- [ ] Click outside modal → modal closes

### Test 5: Reload
- [ ] Click reload button → data refreshes
- [ ] Loading spinner appears during reload

## 🐛 Troubleshooting

### Problem: "Cannot GET /claims"
**Solution:** Route not configured. Add to `app.routes.ts` (see Step 3)

### Problem: "401 Unauthorized"
**Solution:** 
- Check if user is logged in
- Verify token is stored in localStorage
- Check token is valid

### Problem: "404 Not Found"
**Solution:**
- Verify API endpoint is correct
- Check `environment.ts` has correct `apiUrl`
- Test API endpoint with Postman/curl

### Problem: No data showing
**Solution:**
1. Open browser console (F12)
2. Check Network tab for API response
3. Verify response matches expected format
4. Use mock data to test UI (see Step 4)

### Problem: TypeScript errors
**Solution:**
```bash
# Clear Angular cache
rm -rf .angular/cache

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart dev server
ng serve
```

## 📱 Test on Different Devices

### Desktop (Chrome DevTools)
```
F12 → Toggle Device Toolbar → Test different screen sizes
```

### Mobile Breakpoints
- **Large Desktop**: 1920px
- **Desktop**: 1280px
- **Tablet**: 768px
- **Mobile**: 375px

## 🔍 Console Commands for Testing

Open browser console and try:

```javascript
// Check if component loaded
document.querySelector('app-claim-list')

// Check table data
document.querySelectorAll('table tbody tr').length

// Check pagination
document.querySelector('.pagination-info')
```

## 📊 API Testing with cURL

```bash
# Replace with your actual API URL and token
curl -X GET "http://localhost:3000/api/claims?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "status": "success",
  "results": 10,
  "pagination": { ... },
  "data": {
    "claimListItems": [ ... ]
  }
}
```

## 🎯 Success Criteria

✅ Feature is working correctly if:
1. Data loads and displays in table
2. All 10 columns are visible
3. Pagination works (next/prev/page numbers)
4. Page size changes work
5. Row click opens modal
6. Modal shows formatted data
7. Reload button works
8. No console errors
9. Responsive on mobile
10. Loading states appear

## 📚 Next Steps

Once basic functionality works:

1. **Read Full Documentation**
   - See `CLAIM_LIST_IMPLEMENTATION.md`
   - Review `IMPLEMENTATION_SUMMARY.md`

2. **Customize**
   - Adjust table columns
   - Modify styling
   - Add custom filters

3. **Integrate with Backend**
   - Remove mock data
   - Test with real API
   - Handle edge cases

4. **Enhance**
   - Add advanced search
   - Implement export feature
   - Add bulk actions

## 🆘 Need Help?

1. Check documentation files
2. Review browser console for errors
3. Test with mock data to isolate issue
4. Verify API is working with Postman
5. Check Angular error messages

---

**Ready to Go!** 🎉

Navigate to: `http://localhost:4200/claims`
