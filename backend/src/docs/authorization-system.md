# Authorization System Documentation

## Overview

The Medical Survey System implements a comprehensive role-based access control (RBAC) system with resource-level permissions. The authorization system is built on top of JWT authentication and provides granular control over API endpoint access.

## Architecture

### Components

1. **Authentication Middleware** (`src/middleware/auth.js`)
   - Validates JWT tokens
   - Extracts user information from tokens
   - Handles token expiration and validation errors

2. **Authorization Middleware** (`src/middleware/authorization.js`)
   - Implements role-based permission checking
   - Provides resource ownership validation
   - Handles permission denied scenarios

3. **Permission Configuration** (`src/config/constants.js`)
   - Defines roles and their capabilities
   - Maps API endpoints to required permissions
   - Centralizes authorization rules

## Roles

### SuperAdmin
- **Purpose**: System administrator with full access
- **Capabilities**:
  - User management (create, approve, reset passwords)
  - Physician management (create, approve)
  - Hospital management (create, approve)
  - View all survey forms
  - Access to all administrative functions

### SalesPerson
- **Purpose**: Sales personnel who conduct surveys
- **Capabilities**:
  - Create physicians and hospitals (requires approval)
  - Create and manage survey forms
  - View physicians and hospitals
  - Limited to their own resources

## Permission System

### Permission Mapping

The system uses a permission-based approach where each API endpoint is mapped to specific roles:

```javascript
const PERMISSIONS = {
  // User management - SuperAdmin only
  'users.getAll': [ROLES.SUPER_ADMIN],
  'users.create': [ROLES.SUPER_ADMIN],
  'users.approve': [ROLES.SUPER_ADMIN],
  'users.resetPassword': [ROLES.SUPER_ADMIN],
  
  // Physician management - Both roles can create, only SuperAdmin can approve
  'physicians.getAll': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'physicians.create': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'physicians.approve': [ROLES.SUPER_ADMIN],
  
  // Hospital management - Both roles can create, only SuperAdmin can approve
  'hospitals.getAll': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'hospitals.create': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'hospitals.approve': [ROLES.SUPER_ADMIN],
  
  // Survey forms - SalesPerson only for creation/modification
  'surveyForms.create': [ROLES.SALES_PERSON],
  'surveyForms.getAll': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'surveyForms.getById': [ROLES.SUPER_ADMIN, ROLES.SALES_PERSON],
  'surveyForms.update': [ROLES.SALES_PERSON],
  'surveyForms.submit': [ROLES.SALES_PERSON]
};
```

### Middleware Functions

#### `requirePermission(permission)`
- **Purpose**: Checks if user has specific permission
- **Usage**: `requirePermission('users.create')`
- **Returns**: 403 Forbidden if user lacks permission

#### `requireSuperAdmin`
- **Purpose**: Restricts access to SuperAdmin only
- **Usage**: Direct middleware application
- **Returns**: 403 Forbidden for non-SuperAdmin users

#### `requireSalesPerson`
- **Purpose**: Allows SalesPerson and SuperAdmin access
- **Usage**: Direct middleware application
- **Returns**: 403 Forbidden for invalid roles

#### `requireOwnershipOrSuperAdmin(resourceField)`
- **Purpose**: Allows resource owners or SuperAdmin access
- **Usage**: `requireOwnershipOrSuperAdmin('user_id')`
- **Returns**: 403 Forbidden if user doesn't own resource and isn't SuperAdmin

## Usage Examples

### Basic Permission Check
```javascript
// Route accessible only by SuperAdmin
app.get('/users', 
  authenticateToken, 
  requirePermission('users.getAll'), 
  userController.getAllUsers
);
```

### Multiple Role Access
```javascript
// Route accessible by both roles
app.get('/physicians', 
  authenticateToken, 
  requirePermission('physicians.getAll'), 
  physicianController.getAllPhysicians
);
```

### Resource Ownership
```javascript
// Route accessible by resource owner or SuperAdmin
app.get('/surveyforms/:user_id', 
  authenticateToken, 
  requireOwnershipOrSuperAdmin('user_id'), 
  surveyFormController.getUserSurveys
);
```

## Error Responses

### Authentication Errors
```json
{
  "success": false,
  "error": {
    "code": "TOKEN_INVALID",
    "message": "Access token is required"
  }
}
```

### Authorization Errors
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Insufficient permissions to access this resource"
  }
}
```

## Security Features

### Token Validation
- JWT signature verification
- Token expiration checking
- Malformed token detection

### Permission Enforcement
- Role-based access control
- Resource-level permissions
- Ownership validation

### Error Handling
- Consistent error responses
- No sensitive information leakage
- Proper HTTP status codes

## Testing

### Manual Testing
Run the manual test script to verify authorization:
```bash
node src/tests/manual-authorization-test.js
```

### Test Coverage
The authorization system includes tests for:
- ✅ SuperAdmin accessing allowed resources
- ✅ SuperAdmin denied access to SalesPerson-only resources
- ✅ SalesPerson accessing allowed resources
- ✅ SalesPerson denied access to SuperAdmin-only resources
- ✅ Resource ownership enforcement
- ✅ Unauthenticated request rejection
- ✅ Invalid token handling

## Best Practices

### Implementation
1. Always use `authenticateToken` before authorization middleware
2. Use specific permission keys rather than generic role checks
3. Implement resource ownership for user-specific data
4. Handle errors gracefully with appropriate HTTP status codes

### Security
1. Never expose sensitive information in error messages
2. Use consistent error response format
3. Validate all permission configurations
4. Log authorization failures for security monitoring

### Maintenance
1. Keep permission mappings centralized in constants
2. Document all permission changes
3. Test authorization changes thoroughly
4. Review permissions regularly for security compliance

## Future Enhancements

### Potential Improvements
1. **Dynamic Permissions**: Database-driven permission system
2. **Audit Logging**: Track all authorization decisions
3. **Rate Limiting**: Prevent authorization abuse
4. **Permission Inheritance**: Hierarchical role system
5. **Conditional Permissions**: Context-aware authorization

### Scalability Considerations
1. **Caching**: Cache permission lookups for performance
2. **Microservices**: Distributed authorization service
3. **External Identity**: Integration with external auth providers
4. **Policy Engine**: Rule-based authorization system