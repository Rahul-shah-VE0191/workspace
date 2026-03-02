# Claim List API - Implementation Summary

## Overview
Created a complete RESTful API for the `claim-list` collection following the existing backend structure with proper pagination, filtering, and authentication.

## Files Created/Modified

### 1. **Model**: `backend/models/ClaimList.js`
- Mongoose schema matching your exact database structure
- Fields include:
  - `claim_id`: Claim identifier
  - `hospital_code`: Hospital code
  - `bill_procedure_code`: Procedure code
  - `bill_item_name`: Name of the bill item
  - `amount`, `unit_amount`, `quantity`: Billing details
  - `master_category`: Category of the bill item
  - `irdai_payable`, `procedure_construct_payable_boolean`: Payability flags
  - `admissible_amount`, `tariff_amount`: Financial calculations
  - `tariff_text`, `tariff_matched`: Tariff matching info
  - `procedure_construct_savings`, `allowed_quantity_by_construct`: Construct details
  - `const_remarks`: Remarks

- **Indexes** for performance:
  - Compound index on `claim_id` and `hospital_code`
  - Individual indexes on `master_category`, `irdai_payable`, `tariff_matched`
  - Text search on `bill_item_name` and `tariff_text`
  - Timestamp index for sorting

- **Virtual Fields**:
  - `totalSavings`: Calculated as `amount - admissible_amount`
  - `isFullyPayable`: Boolean check for both payability flags

### 2. **Controller**: `backend/controllers/claimListController.js`
Seven endpoints with comprehensive functionality:

#### GET Endpoints:
1. **`getAllClaimListItems`** - Get all items with pagination
2. **`getClaimListItem`** - Get single item by ID
3. **`getClaimListItemsByClaimId`** - Get all items for a specific claim_id
4. **`getClaimListStats`** - Get aggregated statistics by master_category

#### POST/PATCH/DELETE Endpoints:
5. **`createClaimListItem`** - Create new item
6. **`updateClaimListItem`** - Update existing item
7. **`deleteClaimListItem`** - Delete item

### 3. **Routes**: `backend/routes/claimList.js`
- Validation rules using express-validator
- Authentication middleware (`protect`)
- Role-based access control (`restrictTo('admin', 'manager')`)
- Comprehensive route documentation

### 4. **App Registration**: `backend/app.js`
- Added import: `const claimListRoutes = require('./routes/claimList');`
- Registered route: `app.use('/api/claim-list', claimListRoutes);`

## API Endpoints

### Public Access (All require authentication via `protect` middleware)

#### 1. Get All Claim List Items (with Pagination)
```http
GET /api/claim-list?page=1&limit=10
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 10) - Items per page
- `sort` (default: -createdAt) - Sort field (prefix with - for descending)
- `fields` - Comma-separated fields to include/exclude
- `claim_id` - Filter by claim ID
- `hospital_code` - Filter by hospital code
- `master_category` - Filter by category
- `irdai_payable` - Filter by payable status (true/false)
- `tariff_matched` - Filter by tariff match status (true/false)

**Response:**
```json
{
  "status": "success",
  "results": 10,
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalResults": 50,
    "resultsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": {
    "claimListItems": [...]
  }
}
```

#### 2. Get Single Item by ID
```http
GET /api/claim-list/:id
```

#### 3. Get Items by Claim ID
```http
GET /api/claim-list/by-claim/:claimId?page=1&limit=100
```

#### 4. Get Statistics
```http
GET /api/claim-list/stats
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "categoryStats": [
      {
        "_id": "Doctor Fees",
        "count": 150,
        "totalAmount": 135000,
        "totalAdmissibleAmount": 128000,
        "averageAmount": 900,
        "payableCount": 145,
        "tariffMatchedCount": 120
      }
    ]
  }
}
```

### Admin/Manager Only

#### 5. Create New Item
```http
POST /api/claim-list
Content-Type: application/json

{
  "claim_id": "VCC_9874874_4731_2_1766134716_1206955",
  "hospital_code": "HOS-42186",
  "bill_procedure_code": 50417007,
  "bill_item_name": "DR. SAGARDEEP BAWA/DR. NEERJA MISHRA",
  "amount": 900,
  "unit_amount": 900,
  "quantity": 1,
  "master_category": "Doctor Fees",
  "irdai_payable": true,
  "procedure_construct_payable_boolean": true,
  "admissible_amount": 900,
  "admissible_amount_without_procedure_construct": 900,
  "tariff_text": "dr. sagardeep bawa/dr. neerja mishra",
  "tariff_matched": false,
  "tariff_amount": 900,
  "procedure_construct_savings": 0,
  "allowed_quantity_by_construct": 1,
  "const_remarks": "default construct"
}
```

#### 6. Update Item
```http
PATCH /api/claim-list/:id
Content-Type: application/json

{
  "admissible_amount": 850,
  "tariff_matched": true
}
```

#### 7. Delete Item
```http
DELETE /api/claim-list/:id
```

## Usage Examples

### Example 1: Get first page with 20 items
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/claim-list?page=1&limit=20"
```

### Example 2: Filter by claim ID and category
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/claim-list?claim_id=VCC_9874874&master_category=Doctor%20Fees&page=1&limit=10"
```

### Example 3: Get only payable items
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/claim-list?irdai_payable=true&procedure_construct_payable_boolean=true"
```

### Example 4: Sort by amount descending
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/claim-list?sort=-amount&limit=10"
```

### Example 5: Get specific fields only
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3000/api/claim-list?fields=claim_id,bill_item_name,amount,admissible_amount&limit=50"
```

## Features

✅ **Pagination** - Full support with page, limit, and metadata
✅ **Filtering** - Filter by any field using query parameters
✅ **Sorting** - Sort by any field (ascending/descending)
✅ **Field Selection** - Select specific fields to reduce payload size
✅ **Authentication** - JWT-based authentication required
✅ **Authorization** - Role-based access control (Admin/Manager for modifications)
✅ **Validation** - Input validation using express-validator
✅ **Error Handling** - Consistent error responses using custom error handler
✅ **Statistics** - Aggregated data by category
✅ **Performance** - Database indexes for optimized queries
✅ **RESTful Design** - Follows REST principles and existing backend patterns

## Testing

Start the backend server:
```bash
cd backend
npm run dev
```

The API will be available at: `http://localhost:3000/api/claim-list`

## Notes

- All endpoints require authentication (JWT token in Authorization header)
- Create/Update/Delete operations require admin or manager role
- The collection name in MongoDB is `claim-list` (explicitly specified in model)
- Default pagination: 10 items per page
- Default sort: newest first (-createdAt)
- All amounts are in the currency stored in the database
