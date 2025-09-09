/**
 * Complete System Test Suite
 * Runs all integration tests and system verification
 */

const { runSystemVerification } = require('./system-verification');
const { runFinalIntegrationTests } = require('./final-integration-test');
const { runApprovalWorkflowTests } = require('./approval-workflow-test');

// Helper function to check if server is running
function checkServerHealth() {
  return new Promise((resolve) => {
    const http = require('http');
    
    const options = {
      hostname: 'localhost',
      port: process.env.PORT || 3000,
      path: '/health',
      method: 'GET',
      timeout: 5000
    };
    
    const req = http.request(options, (res) => {
      if (res.statusCode === 200) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
    
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    
    req.end();
  });
}

// Main test runner
async function runCompleteSystemTests() {
  console.log('🚀 Starting Complete System Test Suite');
  console.log('======================================');
  
  const startTime = Date.now();
  
  try {
    // Step 1: System Verification
    console.log('\n📋 Step 1: System Component Verification');
    console.log('------------------------------------------');
    
    const systemVerified = await runSystemVerification();
    if (!systemVerified) {
      throw new Error('System verification failed');
    }
    
    // Step 2: Check Server Health
    console.log('\n🏥 Step 2: Server Health Check');
    console.log('-------------------------------');
    
    const serverHealthy = await checkServerHealth();
    if (!serverHealthy) {
      console.log('⚠️  Server is not running. Please start the server first with: node server.js');
      throw new Error('Server health check failed');
    }
    
    console.log('✅ Server is running and healthy');
    
    // Step 3: Final Integration Tests
    console.log('\n🧪 Step 3: Final Integration Tests');
    console.log('-----------------------------------');
    
    const integrationPassed = await runFinalIntegrationTests();
    if (!integrationPassed) {
      throw new Error('Final integration tests failed');
    }
    
    // Step 4: Approval Workflow Tests
    console.log('\n🔄 Step 4: Approval Workflow Tests');
    console.log('-----------------------------------');
    
    const approvalWorkflowPassed = await runApprovalWorkflowTests();
    if (!approvalWorkflowPassed) {
      throw new Error('Approval workflow tests failed');
    }
    
    // Final Summary
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    console.log('\n🎉 Complete System Test Results');
    console.log('================================');
    console.log('✅ System Component Verification: PASSED');
    console.log('✅ Server Health Check: PASSED');
    console.log('✅ Final Integration Tests: PASSED');
    console.log('✅ Approval Workflow Tests: PASSED');
    console.log(`⏱️  Total Duration: ${duration} seconds`);
    console.log('\n🚀 ALL TESTS PASSED! The Medical Survey System is fully integrated and working correctly!');
    console.log('\n📋 System Summary:');
    console.log('- All components are properly wired together');
    console.log('- Authentication and authorization are working');
    console.log('- User, physician, and hospital management workflows are functional');
    console.log('- Survey form creation and management are working');
    console.log('- Approval workflows for all entities are functioning');
    console.log('- Role-based access control is enforced');
    console.log('- Data validation is working correctly');
    console.log('- Error handling is properly implemented');
    
    return true;
    
  } catch (error) {
    console.error('\n💥 Complete system test suite failed:', error.message);
    console.log('\n📋 Troubleshooting Tips:');
    console.log('1. Ensure the server is running: node server.js');
    console.log('2. Check database connection and migrations');
    console.log('3. Verify environment variables are set correctly');
    console.log('4. Review the error messages above for specific issues');
    return false;
  }
}

// Export for use in other scripts
module.exports = {
  runCompleteSystemTests,
  checkServerHealth
};

// Run tests if called directly
if (require.main === module) {
  runCompleteSystemTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner error:', error);
      process.exit(1);
    });
}