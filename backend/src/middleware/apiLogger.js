const colors = require('colors');

/**
 * API Request/Response Logger Middleware
 * Provides beautiful, formatted logging for all API calls
 */

// Configure colors theme
colors.setTheme({
  info: 'cyan',
  success: 'green',
  warning: 'yellow',
  error: 'red',
  debug: 'blue',
  verbose: 'magenta',
  timestamp: 'gray',
  method: 'bold',
  url: 'underline',
  status: 'inverse'
});

/**
 * Format JSON data for pretty printing
 */
function formatJSON(data) {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  try {
    return JSON.stringify(data, null, 2);
  } catch (error) {
    return '[Invalid JSON]';
  }
}

/**
 * Get status color based on HTTP status code
 */
function getStatusColor(statusCode) {
  if (statusCode >= 200 && statusCode < 300) return 'success';
  if (statusCode >= 300 && statusCode < 400) return 'info';
  if (statusCode >= 400 && statusCode < 500) return 'warning';
  if (statusCode >= 500) return 'error';
  return 'debug';
}

/**
 * Get method color
 */
function getMethodColor(method) {
  switch (method.toUpperCase()) {
    case 'GET': return 'info';
    case 'POST': return 'success';
    case 'PUT': return 'warning';
    case 'DELETE': return 'error';
    case 'PATCH': return 'verbose';
    default: return 'debug';
  }
}

/**
 * Format request headers (exclude sensitive data)
 */
function formatHeaders(headers) {
  const filtered = { ...headers };
  
  // Remove sensitive headers
  delete filtered.authorization;
  delete filtered.cookie;
  delete filtered['x-api-key'];
  
  // Only show relevant headers
  const relevantHeaders = {};
  if (filtered['content-type']) relevantHeaders['content-type'] = filtered['content-type'];
  if (filtered['user-agent']) relevantHeaders['user-agent'] = filtered['user-agent'];
  if (filtered['x-forwarded-for']) relevantHeaders['x-forwarded-for'] = filtered['x-forwarded-for'];
  
  return relevantHeaders;
}

/**
 * Main API Logger Middleware
 */
function apiLogger(req, res, next) {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  
  // Generate unique request ID
  const requestId = Math.random().toString(36).substring(2, 8).toUpperCase();
  req.requestId = requestId;
  
  // Log incoming request
  console.log('\n' + '='.repeat(80).timestamp);
  console.log(`🚀 INCOMING REQUEST [${requestId}]`.method);
  console.log(`⏰ ${timestamp}`.timestamp);
  console.log(`${req.method.toUpperCase()}`[getMethodColor(req.method)] + ` ${req.originalUrl}`.url);
  
  // Log query parameters
  if (Object.keys(req.query).length > 0) {
    console.log('📋 Query Parameters:'.info);
    console.log(formatJSON(req.query).debug);
  }
  
  // Log request body (exclude sensitive data)
  if (req.body && Object.keys(req.body).length > 0) {
    const sanitizedBody = { ...req.body };
    if (sanitizedBody.password) sanitizedBody.password = '[HIDDEN]';
    if (sanitizedBody.token) sanitizedBody.token = '[HIDDEN]';
    
    console.log('📦 Request Body:'.info);
    console.log(formatJSON(sanitizedBody).debug);
  }
  
  // Log relevant headers
  const headers = formatHeaders(req.headers);
  if (Object.keys(headers).length > 0) {
    console.log('📋 Headers:'.info);
    console.log(formatJSON(headers).debug);
  }
  
  // Log user info if available
  if (req.user) {
    console.log('👤 User:'.info);
    console.log(`   ID: ${req.user.user_id}, Role: ${req.user.role}, Email: ${req.user.email}`.debug);
  }
  
  // Capture original res.json to log response
  const originalJson = res.json;
  let responseData = null;
  
  res.json = function(data) {
    responseData = data;
    return originalJson.call(this, data);
  };
  
  // Capture original res.send to log response
  const originalSend = res.send;
  res.send = function(data) {
    if (!responseData && data) {
      try {
        responseData = typeof data === 'string' ? JSON.parse(data) : data;
      } catch (e) {
        responseData = data;
      }
    }
    return originalSend.call(this, data);
  };
  
  // Log response when request finishes
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusColor = getStatusColor(res.statusCode);
    
    console.log('\n' + '📤 RESPONSE'.method + ` [${requestId}]`);
    console.log(`⚡ Status: ${res.statusCode}`[statusColor] + ` | Duration: ${duration}ms`.timestamp);
    
    // Log response data
    if (responseData) {
      console.log('📋 Response Data:'.info);
      
      // Handle different response types
      if (responseData.success !== undefined) {
        // Standard API response format
        console.log(`   Success: ${responseData.success}`[responseData.success ? 'success' : 'error']);
        
        if (responseData.message) {
          console.log(`   Message: ${responseData.message}`.info);
        }
        
        if (responseData.data) {
          console.log('   Data:'.info);
          console.log(formatJSON(responseData.data).debug);
        }
        
        if (responseData.error) {
          console.log('   Error:'.error);
          console.log(formatJSON(responseData.error).error);
        }
        
        if (responseData.count !== undefined) {
          console.log(`   Count: ${responseData.count}`.info);
        }
      } else {
        // Non-standard response
        console.log(formatJSON(responseData).debug);
      }
    }
    
    // Performance indicator
    let perfIndicator = '🟢'; // Fast
    if (duration > 1000) perfIndicator = '🔴'; // Slow
    else if (duration > 500) perfIndicator = '🟡'; // Medium
    
    console.log(`${perfIndicator} Request completed in ${duration}ms`.timestamp);
    console.log('='.repeat(80).timestamp + '\n');
  });
  
  // Handle errors
  res.on('error', (error) => {
    console.log(`❌ Response Error [${requestId}]:`.error);
    console.log(error.message.error);
  });
  
  next();
}

/**
 * Error Logger - logs detailed error information
 */
function errorLogger(error, req, res, next) {
  const requestId = req.requestId || 'UNKNOWN';
  
  console.log('\n' + '💥 ERROR OCCURRED'.error + ` [${requestId}]`);
  console.log(`⏰ ${new Date().toISOString()}`.timestamp);
  console.log(`🔍 ${req.method} ${req.originalUrl}`.url);
  
  if (error.name) {
    console.log(`📛 Error Type: ${error.name}`.error);
  }
  
  if (error.message) {
    console.log(`💬 Message: ${error.message}`.error);
  }
  
  if (error.stack && process.env.NODE_ENV === 'development') {
    console.log('📚 Stack Trace:'.error);
    console.log(error.stack.error);
  }
  
  if (error.code) {
    console.log(`🔢 Error Code: ${error.code}`.error);
  }
  
  console.log('='.repeat(80).timestamp + '\n');
  
  next(error);
}

/**
 * Startup Logger - logs server startup information
 */
function logServerStart(port) {
  console.log('\n' + '🚀 SERVER STARTING'.success.bold);
  console.log('='.repeat(50).timestamp);
  console.log(`📅 Time: ${new Date().toISOString()}`.timestamp);
  console.log(`🌐 Port: ${port}`.info);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`.info);
  console.log(`📊 Health Check: http://localhost:${port}/api/health`.url);
  console.log('='.repeat(50).timestamp);
  console.log('🎯 API Endpoints:'.info);
  console.log('   • POST /api/auth/login'.debug);
  console.log('   • POST /api/auth/register'.debug);
  console.log('   • GET  /api/users'.debug);
  console.log('   • GET  /api/physicians'.debug);
  console.log('   • GET  /api/hospitals'.debug);
  console.log('   • GET  /api/surveyForms'.debug);
  console.log('='.repeat(50).timestamp);
  console.log('📝 Logging: API requests and responses will be logged below'.success);
  console.log('='.repeat(50).timestamp + '\n');
}

module.exports = {
  apiLogger,
  errorLogger,
  logServerStart
};