#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Final Integration Test Execution Script
 * Runs all integration tests in the correct order and generates comprehensive reports
 */

class FinalIntegrationRunner {
  constructor() {
    this.results = {
      systemVerification: null,
      integrationTests: null,
      apiVerification: null,
      overallStatus: 'PENDING'
    };
  }

  async runFinalIntegration() {
    console.log('🚀 MEDICAL SURVEY SYSTEM - FINAL INTEGRATION TEST SUITE');
    console.log('=' .repeat(70));
    console.log('This comprehensive test suite will verify all system components');
    console.log('are properly integrated and working together.\n');
    
    try {
      // Phase 1: System Verification
      console.log('📋 PHASE 1: System Component Verification');
      console.log('-'.repeat(50));
      await this.runSystemVerification();
      
      // Phase 2: Database and Core Integration Tests
      console.log('\n📋 PHASE 2: Database and Core Integration Tests');
      console.log('-'.repeat(50));
      await this.runCoreIntegrationTests();
      
      // Phase 3: API Endpoint Verification
      console.log('\n📋 PHASE 3: API Endpoint Verification');
      console.log('-'.repeat(50));
      await this.runAPIVerification();
      
      // Phase 4: Complete Workflow Testing
      console.log('\n📋 PHASE 4: Complete Workflow Testing');
      console.log('-'.repeat(50));
      await this.runCompleteWorkflowTests();
      
      // Generate final comprehensive report
      this.generateFinalReport();
      
    } catch (error) {
      console.error('❌ Final integration test suite failed:', error.message);
      this.results.overallStatus = 'FAILED';
      throw error;
    }
  }

  async runSystemVerification() {
    console.log('🔍 Running system component verification...');
    
    const result = await this.executeTest('node', ['system-verification.js']);
    this.results.systemVerification = result;
    
    if (result.success) {
      console.log('✅ System verification completed successfully');
    } else {
      console.log('❌ System verification failed');
      console.log('⚠️ Continuing with integration tests to identify specific issues...');
    }
  }

  async runCoreIntegrationTests() {
    console.log('🔧 Running core integration tests...');
    
    const result = await this.executeTest('node', ['integration-test.js']);
    this.results.integrationTests = result;
    
    if (result.success) {
      console.log('✅ Core integration tests completed successfully');
    } else {
      console.log('❌ Core integration tests failed');
      throw new Error('Core integration tests failed - cannot proceed with API testing');
    }
  }

  async runAPIVerification() {
    console.log('🌐 Running API endpoint verification...');
    
    // Start server for API testing
    const serverProcess = await this.startTestServer();
    
    try {
      // Wait for server to be ready
      await this.waitForServer();
      
      const result = await this.executeTest('node', ['api-endpoint-verification.js']);
      this.results.apiVerification = result;
      
      if (result.success) {
        console.log('✅ API endpoint verification completed successfully');
      } else {
        console.log('❌ API endpoint verification failed');
      }
      
    } finally {
      // Stop the test server
      if (serverProcess) {
        serverProcess.kill('SIGTERM');
        console.log('🛑 Test server stopped');
      }
    }
  }

  async runCompleteWorkflowTests() {
    console.log('🔄 Running complete workflow tests...');
    
    // Start server for workflow testing
    const serverProcess = await this.startTestServer();
    
    try {
      // Wait for server to be ready
      await this.waitForServer();
      
      // Run comprehensive workflow tests
      const result = await this.executeTest('node', ['run-integration-tests.js']);
      this.results.workflowTests = result;
      
      if (result.success) {
        console.log('✅ Complete workflow tests completed successfully');
      } else {
        console.log('❌ Complete workflow tests failed');
      }
      
    } finally {
      // Stop the test server
      if (serverProcess) {
        serverProcess.kill('SIGTERM');
        console.log('🛑 Test server stopped');
      }
    }
  }

  async executeTest(command, args) {
    return new Promise((resolve) => {
      console.log(`   Executing: ${command} ${args.join(' ')}`);
      
      const testProcess = spawn(command, args, {
        cwd: __dirname,
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test' }
      });
      
      let output = '';
      let errorOutput = '';
      
      testProcess.stdout.on('data', (data) => {
        const text = data.toString();
        output += text;
        // Show real-time output with indentation
        process.stdout.write('   ' + text.replace(/\n/g, '\n   '));
      });
      
      testProcess.stderr.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        process.stderr.write('   ' + text.replace(/\n/g, '\n   '));
      });
      
      testProcess.on('close', (code) => {
        resolve({
          success: code === 0,
          exitCode: code,
          output: output,
          error: errorOutput,
          timestamp: new Date().toISOString()
        });
      });
    });
  }

  async startTestServer() {
    console.log('   🚀 Starting test server...');
    
    return new Promise((resolve, reject) => {
      const serverProcess = spawn('node', ['../../server.js'], {
        cwd: __dirname,
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test', PORT: 3000 }
      });
      
      serverProcess.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('server is running')) {
          console.log('   ✅ Test server started successfully');
          resolve(serverProcess);
        }
      });
      
      serverProcess.stderr.on('data', (data) => {
        console.error('   Server error:', data.toString());
      });
      
      serverProcess.on('error', (error) => {
        reject(new Error(`Failed to start server: ${error.message}`));
      });
      
      // Timeout after 15 seconds
      setTimeout(() => {
        reject(new Error('Server startup timeout'));
      }, 15000);
    });
  }

  async waitForServer() {
    console.log('   ⏳ Waiting for server to be ready...');
    
    const axios = require('axios');
    const maxAttempts = 30;
    const delay = 1000;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await axios.get('http://localhost:3000/health', { timeout: 2000 });
        if (response.data.success) {
          console.log('   ✅ Server is ready for testing');
          return;
        }
      } catch (error) {
        if (attempt === maxAttempts) {
          throw new Error('Server failed to become ready within timeout period');
        }
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  generateFinalReport() {
    console.log('\n' + '='.repeat(70));
    console.log('📊 FINAL INTEGRATION TEST REPORT');
    console.log('='.repeat(70));
    
    // Calculate overall status
    const allResults = Object.values(this.results).filter(r => r !== null && r !== 'PENDING');
    const successfulTests = allResults.filter(r => r.success).length;
    const totalTests = allResults.length;
    
    this.results.overallStatus = successfulTests === totalTests ? 'PASSED' : 'FAILED';
    
    console.log(`\n📈 Overall Test Summary:`);
    console.log(`   Overall Status: ${this.results.overallStatus === 'PASSED' ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Test Phases Completed: ${totalTests}`);
    console.log(`   Successful Phases: ${successfulTests}`);
    console.log(`   Failed Phases: ${totalTests - successfulTests}`);
    
    if (totalTests > 0) {
      const successRate = ((successfulTests / totalTests) * 100).toFixed(1);
      console.log(`   Success Rate: ${successRate}%`);
    }
    
    console.log(`\n📋 Phase-by-Phase Results:`);
    
    if (this.results.systemVerification) {
      const status = this.results.systemVerification.success ? '✅ PASSED' : '❌ FAILED';
      console.log(`   1. System Verification: ${status}`);
    }
    
    if (this.results.integrationTests) {
      const status = this.results.integrationTests.success ? '✅ PASSED' : '❌ FAILED';
      console.log(`   2. Core Integration Tests: ${status}`);
    }
    
    if (this.results.apiVerification) {
      const status = this.results.apiVerification.success ? '✅ PASSED' : '❌ FAILED';
      console.log(`   3. API Endpoint Verification: ${status}`);
    }
    
    if (this.results.workflowTests) {
      const status = this.results.workflowTests.success ? '✅ PASSED' : '❌ FAILED';
      console.log(`   4. Complete Workflow Tests: ${status}`);
    }
    
    // Show failed phases details
    const failedPhases = [];
    if (this.results.systemVerification && !this.results.systemVerification.success) {
      failedPhases.push('System Verification');
    }
    if (this.results.integrationTests && !this.results.integrationTests.success) {
      failedPhases.push('Core Integration Tests');
    }
    if (this.results.apiVerification && !this.results.apiVerification.success) {
      failedPhases.push('API Endpoint Verification');
    }
    if (this.results.workflowTests && !this.results.workflowTests.success) {
      failedPhases.push('Complete Workflow Tests');
    }
    
    if (failedPhases.length > 0) {
      console.log(`\n❌ Failed Phases:`);
      failedPhases.forEach((phase, index) => {
        console.log(`   ${index + 1}. ${phase}`);
      });
      console.log(`\n💡 Check individual test reports for detailed error information.`);
    }
    
    // Generate comprehensive report file
    const reportData = {
      timestamp: new Date().toISOString(),
      overallStatus: this.results.overallStatus,
      summary: {
        totalPhases: totalTests,
        successfulPhases: successfulTests,
        failedPhases: totalTests - successfulTests,
        successRate: totalTests > 0 ? ((successfulTests / totalTests) * 100).toFixed(1) : 0
      },
      phaseResults: this.results,
      recommendations: this.generateRecommendations()
    };
    
    fs.writeFileSync(
      path.join(__dirname, 'final-integration-report.json'),
      JSON.stringify(reportData, null, 2)
    );
    
    console.log(`\n📄 Comprehensive report saved to: src/tests/final-integration-report.json`);
    
    // Final status message
    if (this.results.overallStatus === 'PASSED') {
      console.log('\n🎉 CONGRATULATIONS! 🎉');
      console.log('All integration tests passed successfully!');
      console.log('The Medical Survey System is fully integrated and ready for deployment.');
      console.log('\n✅ System Status: READY FOR PRODUCTION');
    } else {
      console.log('\n⚠️ INTEGRATION ISSUES DETECTED');
      console.log('Some integration tests failed. Please review the detailed reports');
      console.log('and fix the identified issues before deployment.');
      console.log('\n❌ System Status: REQUIRES FIXES');
    }
    
    console.log('\n📚 Available Reports:');
    console.log('   • System Verification: src/tests/system-verification-report.json');
    console.log('   • Integration Tests: src/tests/integration-test-report.json');
    console.log('   • Final Report: src/tests/final-integration-report.json');
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.results.systemVerification && !this.results.systemVerification.success) {
      recommendations.push('Review system component structure and ensure all required files are present');
    }
    
    if (this.results.integrationTests && !this.results.integrationTests.success) {
      recommendations.push('Check database connectivity and schema integrity');
    }
    
    if (this.results.apiVerification && !this.results.apiVerification.success) {
      recommendations.push('Verify API endpoints are properly configured and accessible');
    }
    
    if (this.results.workflowTests && !this.results.workflowTests.success) {
      recommendations.push('Test complete user workflows manually to identify workflow issues');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('All tests passed - system is ready for deployment');
    }
    
    return recommendations;
  }
}

// Run final integration tests if called directly
if (require.main === module) {
  const runner = new FinalIntegrationRunner();
  runner.runFinalIntegration()
    .then(() => {
      console.log('\n🏁 Final integration test suite execution completed!');
      process.exit(runner.results.overallStatus === 'PASSED' ? 0 : 1);
    })
    .catch((error) => {
      console.error('\n💥 Final integration test suite execution failed:', error.message);
      process.exit(1);
    });
}

module.exports = FinalIntegrationRunner;