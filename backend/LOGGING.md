# 📝 API Logging System

This project includes a comprehensive API logging system that provides beautiful, formatted logs for all API requests and responses.

## 🎯 Features

### ✅ **Request Logging**
- **Method & URL**: Colored HTTP methods (GET, POST, PUT, DELETE)
- **Query Parameters**: Formatted JSON display
- **Request Body**: Sanitized (passwords/tokens hidden)
- **Headers**: Relevant headers only (sensitive data filtered)
- **User Info**: Logged user details when authenticated
- **Request ID**: Unique ID for tracking requests

### ✅ **Response Logging**
- **Status Code**: Color-coded by status (green=success, red=error, etc.)
- **Response Time**: Performance indicator with colored duration
- **Response Data**: Formatted JSON with truncation for large responses
- **Success/Error Status**: Clear indication of API call results
- **Data Count**: Shows count for list responses

### ✅ **Error Logging**
- **Detailed Error Info**: Error type, message, and stack trace
- **Request Context**: Which API call caused the error
- **Development Mode**: Full stack traces in development

### ✅ **Performance Monitoring**
- **Response Time**: Millisecond precision
- **Performance Indicators**: 🟢 Fast (<500ms), 🟡 Medium (<1000ms), 🔴 Slow (>1000ms)

## 🎨 Log Format Example

```
================================================================================
🚀 INCOMING REQUEST [A1B2C3]
⏰ 2025-08-12T17:10:39.145Z
POST /api/auth/login
📋 Query Parameters:
{
  "status": "active"
}
📦 Request Body:
{
  "email": "admin@medicalsystem.com",
  "password": "[HIDDEN]"
}
👤 User:
   ID: 1, Role: SuperAdmin, Email: admin@medicalsystem.com

📤 RESPONSE [A1B2C3]
⚡ Status: 200 | Duration: 45ms
📋 Response Data:
   Success: true
   Message: Login successful
   Data:
   {
     "token": "[HIDDEN]",
     "user": {
       "user_id": 1,
       "email": "admin@medicalsystem.com",
       "name": "System Administrator",
       "role": "SuperAdmin"
     }
   }
🟢 Request completed in 45ms
================================================================================
```

## 🔧 Configuration

### Environment Variables
```env
# Reduce Prisma query logging
PRISMA_LOG_LEVEL=warn

# Set to 'debug' to see all Prisma queries
PRISMA_LOG_LEVEL=debug
```

### Prisma Logging Levels
- **Production**: Only warnings and errors
- **Development**: Warnings and errors (queries hidden by default)
- **Debug Mode**: All queries, info, warnings, and errors

## 🚀 Usage

### Start Server
```bash
npm run dev
```

### Demo API Calls
```bash
# Run this in a separate terminal while server is running
node demo-api-calls.js
```

## 🎯 Log Types

### 📡 **Request Logs**
- Show incoming API calls with all relevant data
- Sanitize sensitive information (passwords, tokens)
- Include user context when authenticated

### 📤 **Response Logs**
- Show API responses with formatted data
- Color-coded status indicators
- Performance metrics

### 💥 **Error Logs**
- Detailed error information
- Stack traces in development mode
- Request context for debugging

### 🚀 **Startup Logs**
- Server startup information
- Available endpoints
- Configuration details

## 🎨 Color Coding

- **🟢 Green**: Success responses (200-299)
- **🔵 Blue**: Info responses (300-399)
- **🟡 Yellow**: Client errors (400-499)
- **🔴 Red**: Server errors (500+)
- **⚪ Gray**: Timestamps and metadata

## 🔒 Security Features

### Sensitive Data Filtering
- Passwords are replaced with `[HIDDEN]`
- Authorization tokens are sanitized
- API keys are filtered from headers
- Only relevant headers are logged

### Request Tracking
- Unique request IDs for correlation
- Request/response pairing
- Error correlation with original request

## 📊 Performance Monitoring

### Response Time Indicators
- **🟢 Fast**: < 500ms
- **🟡 Medium**: 500ms - 1000ms
- **🔴 Slow**: > 1000ms

### Metrics Logged
- Request duration in milliseconds
- Database query performance (when enabled)
- Memory usage indicators

## 🛠️ Customization

### Modify Log Format
Edit `src/middleware/apiLogger.js` to customize:
- Log colors and formatting
- Data truncation limits
- Sensitive data filters
- Performance thresholds

### Enable/Disable Features
- Set `PRISMA_LOG_LEVEL=debug` for database query logging
- Modify `formatJSON()` function for response formatting
- Adjust `maxLength` parameter for data truncation

## 📝 Best Practices

1. **Monitor Performance**: Watch for slow requests (🔴 indicators)
2. **Check Error Patterns**: Look for recurring error types
3. **Validate Data Flow**: Ensure request/response data is correct
4. **Security Review**: Verify sensitive data is properly hidden
5. **Log Rotation**: Consider log rotation for production environments

## 🔍 Troubleshooting

### Common Issues
- **Colors not showing**: Ensure terminal supports ANSI colors
- **Too verbose**: Set `PRISMA_LOG_LEVEL=warn` to reduce database logs
- **Missing logs**: Check middleware order in `app.js`
- **Performance issues**: Monitor slow request indicators

### Debug Mode
Set environment variables for detailed logging:
```env
NODE_ENV=development
PRISMA_LOG_LEVEL=debug
```

This logging system provides comprehensive visibility into your API operations while maintaining security and performance!