# Bulk Import API Guide

This guide covers how to use the bulk import functionality for physicians and hospitals in the Medical Survey System API.

## Overview

The bulk import feature allows SuperAdmin users to import multiple physicians or hospitals at once using JSON arrays. This is particularly useful for initial data setup or migrating data from external systems.

## Authentication & Authorization

- **Required Role**: SuperAdmin only
- **Authentication**: Bearer token required in Authorization header
- **Permissions**: Uses `physicians.approve` and `hospitals.approve` permissions

## API Endpoints

### 1. Bulk Import Physicians

**Endpoint**: `POST /api/physicians/bulk-import`

**Headers**:
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "physicians": [
    {
      "physician": "Dr. John Smith",
      "specialty": "Cardiology",
      "email": "john.smith@example.com",
      "phone": "+1234567890"
    },
    {
      "name": "Dr. Sarah Johnson",
      "specialty": "Oncology",
      "email": "sarah.johnson@example.com"
    }
  ]
}
```

**Field Specifications**:
- `physician` or `name` (required): Physician's full name
- `specialty` (optional): Medical specialty (defaults to "General Medicine")
- `email` (optional): Valid email address
- `phone` (optional): Contact phone number

### 2. Bulk Import Hospitals

**Endpoint**: `POST /api/hospitals/bulk-import`

**Headers**:
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "hospitals": [
    {
      "hospital_name": "City General Hospital",
      "address": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "pincode": "10001",
      "email": "info@citygeneral.com",
      "phone": "+1234567890"
    },
    {
      "name": "Metro Medical Center",
      "city": "Los Angeles",
      "state": "CA",
      "pincode": "90210"
    }
  ]
}
```

**Field Specifications**:
- `hospital_name`, `hoapital_name`, or `name` (required): Hospital's full name
- `address` (optional): Physical address
- `city` (optional): City name (defaults to "Unknown")
- `state` (optional): State/province (defaults to "Unknown")
- `pincode` (optional): Postal code (defaults to "000000")
- `email` (optional): Valid email address
- `phone` (optional): Contact phone number

## Response Format

Both endpoints return a detailed response with import results:

```json
{
  "success": true,
  "message": "Bulk import completed. 2 physicians imported successfully.",
  "summary": {
    "total_processed": 3,
    "successful": 2,
    "failed": 1,
    "duplicates": 0
  },
  "results": {
    "successful": [
      {
        "index": 0,
        "physician_id": 123,
        "name": "Dr. John Smith"
      }
    ],
    "failed": [
      {
        "index": 2,
        "data": { "name": "" },
        "error": "Physician name is required"
      }
    ],
    "duplicates": [
      {
        "index": 1,
        "data": { "name": "Dr. Existing Doctor" },
        "existing_id": 45,
        "message": "Physician with this name already exists"
      }
    ]
  }
}
```

## Import Behavior

### Physicians
- **Auto-approval**: All imported physicians are automatically approved (`isActive: true`)
- **Non-custom**: Imported physicians are marked as non-custom (`is_custom: false`)
- **Duplicate detection**: Based on exact name match (case-insensitive)
- **Required fields**: Only `name` is required
- **Default specialty**: "General Medicine" if not provided

### Hospitals
- **Auto-approval**: All imported hospitals are automatically approved (`isActive: true`)
- **Non-custom**: Imported hospitals are marked as non-custom (`is_custom: false`)
- **Duplicate detection**: Based on exact name match (case-insensitive)
- **Required fields**: Only `name` is required
- **Default values**: 
  - City: "Unknown"
  - State: "Unknown"
  - Pincode: "000000"

## Error Handling

### Common Error Responses

**401 Unauthorized**:
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Access token is required"
  }
}
```

**403 Forbidden**:
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Only SuperAdmin can perform bulk import"
  }
}
```

**400 Bad Request**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "physicians array is required and must contain at least one physician"
  }
}
```

### Individual Record Errors

Records that fail validation or processing are included in the `failed` array with specific error messages:

- "Physician/Hospital name is required"
- "Invalid email format"
- Database constraint violations

## Usage Examples

### Example 1: Import Physicians with cURL

```bash
curl -X POST http://localhost:3000/api/physicians/bulk-import \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "physicians": [
      {
        "physician": "Dr. Alice Cooper",
        "specialty": "Neurology",
        "email": "alice.cooper@hospital.com"
      },
      {
        "name": "Dr. Bob Wilson",
        "specialty": "Pediatrics"
      }
    ]
  }'
```

### Example 2: Import Hospitals with JavaScript

```javascript
const importHospitals = async () => {
  const response = await fetch('/api/hospitals/bulk-import', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      hospitals: [
        {
          hospital_name: "St. Mary's Hospital",
          city: "Boston",
          state: "MA",
          pincode: "02101",
          email: "contact@stmarys.com"
        },
        {
          name: "Regional Medical Center",
          address: "456 Oak Avenue",
          city: "Chicago",
          state: "IL",
          pincode: "60601"
        }
      ]
    })
  });
  
  const result = await response.json();
  console.log('Import results:', result);
};
```

## Best Practices

1. **Validate data before import**: Ensure all required fields are present and properly formatted
2. **Handle duplicates**: Review the duplicates array to decide if updates are needed
3. **Process results**: Check both successful and failed arrays to understand import outcomes
4. **Batch size**: Keep imports reasonable in size (recommended: 100-500 records per request)
5. **Error recovery**: Use the index field in results to map back to original data for error handling

## Data Preparation Tips

### For Physicians:
- Ensure names are properly formatted (e.g., "Dr. John Smith")
- Validate email addresses before import
- Use consistent specialty naming conventions

### For Hospitals:
- Standardize address formats
- Validate pincode formats (6 digits recommended)
- Ensure city and state names are consistent

## Integration with Frontend

The bulk import can be integrated into admin interfaces with file upload functionality:

```javascript
// Example: Process CSV/Excel data for bulk import
const processBulkData = (csvData) => {
  const physicians = csvData.map(row => ({
    physician: row.name,
    specialty: row.specialty || 'General Medicine',
    email: row.email || null,
    phone: row.phone || null
  }));
  
  return { physicians };
};
```

## Database Impact

- **Physicians**: Creates records in `physicians` table with `created_by` set to importing user
- **Hospitals**: Creates records in `hospitals` table with `created_by` set to importing user
- **Auto-increment IDs**: New records get auto-generated IDs
- **Timestamps**: `created_at` and `updated_at` are automatically set
- **Relations**: Records are linked to the importing SuperAdmin user

## Monitoring and Logging

All bulk import operations are logged with:
- User ID performing the import
- Number of records processed
- Success/failure counts
- Error details for failed records

Check server logs for detailed import information and troubleshooting.