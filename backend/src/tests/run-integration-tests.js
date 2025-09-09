const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Comprehensive Integration Test Runner
 * Runs all integration tests and generates a detailed report
 */

class IntegrationTestRunner {
  constructor() {
    this.testResults = {
      passed: 0,
      failed: 0,
      total: 0,
      details: []
    };
    this.serverProcess = null;
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive Integration Test Suite\n');
    console.log('=' .repeat(60));
    
    try {
      // 1. Check prerequisites
      await this.checkPrerequisites();
      
      // 2. Start the server
      await this.startServer();
      
      // 3. Wait for server to be ready
      await this.waitForServer();
      
      // 4. Run database integration tests
      await this.runTest('Database Integration Test', './integration-test.js');
      
      // 5. Run API endpoint verification tests
      await this.runTest('API Endpoint Verification', './api-endpoint-verification.js');
      
      // 6. Run existing test suites
      await this.runExistingTests();
      
      // 7. Generate final report
      this.generateFinalReport();
      
    } catch (error) {
      console.error('❌ Integration test suite failed:', error.message);
      throw error;
    } finally {
      await this.stopServer();
    }
  }

  async checkPrerequisites() {
    console.log('🔍 Checking prerequisites...');
    
    // Check if .env file exists
    if (!fs.existsSync('.env')) {
      throw new Error('.env file not found. Please create it with required environment variables.');
    }
    
    // Check if database is accessible
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    try {
      await prisma.$connect();
      console.log('✅ Database connection verified');
      await prisma.$disconnect();
    } catch (error) {
      throw new Error(`Database connection failed: ${error.message}`);
    }
    
    // Check if required dependencies are installed
    const requiredPackages = ['express', 'prisma', '@prisma/client', 'bcryptjs', 'jsonwebtoken', 'axios'];
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    for (const pkg of requiredPackages) {
      if (!packageJson.dependencies[pkg] && !packageJson.devDependencies[pkg]) {
        throw new Error(`Required package ${pkg} is not installed`);
      }
    }
    
    console.log('✅ All prerequisites verified');
  }

  async startServer() {
    console.log('🚀 Starting test server...');
    
    return new Promise((resolve, reject) => {
      this.serverProcess = spawn('node', ['server.js'], {
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test' }
      });
      
      this.serverProcess.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('server is running')) {
          console.log('✅ Test server started successfully');
          resolve();
        }
      });
      
      this.serverProcess.stderr.on('data', (data) => {
        console.error('Server error:', data.toString());
      });
      
      this.serverProcess.on('error', (error) => {
        reject(new Error(`Failed to start server: ${error.message}`));
      });
      
      // Timeout after 10 seconds
      setTimeout(() => {
        reject(new Error('Server startup timeout'));
      }, 10000);
    });
  }

  async waitForServer() {
    console.log('⏳ Waiting for server to be ready...');
    
    const axios = require('axios');
    const maxAttempts = 30;
    const delay = 1000;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await axios.get('http://localhost:3000/health', { timeout: 2000 });
        if (response.data.success) {
          console.log('✅ Server is ready for testing');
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

  async runTest(testName, testFile) {
    console.log(`\n📋 Running ${testName}...`);
    console.log('-'.repeat(40));
    
    return new Promise((resolve) => {
      const testProcess = spawn('node', [path.join(__dirname, testFile)], {
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test' }
      });
      
      let output = '';
      let errorOutput = '';
      
      testProcess.stdout.on('data', (data) => {
        const text = data.toString();
        output += text;
        process.stdout.write(text);
      });
      
      testProcess.stderr.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        process.stderr.write(text);
      });
      
      testProcess.on('close', (code) => {
        this.testResults.total++;
        
        if (code === 0) {
          this.testResults.passed++;
          this.testResults.details.push({
            name: testName,
            status: 'PASSED',
            output: output
          });
          console.log(`✅ ${testName} completed successfully`);
        } else {
          this.testResults.failed++;
          this.testResults.details.push({
            name: testName,
            status: 'FAILED',
            output: output,
            error: errorOutput
          });
          console.log(`❌ ${testName} failed with exit code ${code}`);
        }
        
        resolve();
      });
    });
  }

  async runExistingTests() {
    console.log('\n🔄 Running existing test suites...');
    
    const testFiles = [
      { name: 'Authentication Tests', file: './auth-test.js' },
      { name: 'Authorization Tests', file: './authorization.test.js' },
      { name: 'Validation Tests', file: './validation.test.js' },
      { name: 'Error Handling Tests', file: './error-handling.test.js' }
    ];
    
    for (const test of testFiles) {
      const testPath = path.join(__dirname, test.file);
      if (fs.existsSync(testPath)) {
        await this.runTest(test.name, test.file);
      } else {
        console.log(`⚠️ Test file ${test.file} not found, skipping...`);
      }
    }
  }

  generateFinalReport() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 INTEGRATION TEST SUITE FINAL REPORT');
    console.log('='.repeat(60));
    
    console.log(`\n📈 Test Summary:`);
    console.log(`   Total Tests: ${this.testResults.total}`);
    console.log(`   Passed: ${this.testResults.passed} ✅`);
    console.log(`   Failed: ${this.testResults.failed} ❌`);
    console.log(`   Success Rate: ${((this.testResults.passed / this.testResults.total) * 100).toFixed(1)}%`);
    
    console.log(`\n📋 Detailed Results:`);
    this.testResults.details.forEach((test, index) => {
      const status = test.status === 'PASSED' ? '✅' : '❌';
      console.log(`   ${index + 1}. ${test.name}: ${status} ${test.status}`);
    });
    
    if (this.testResults.failed > 0) {
      console.log(`\n⚠️ Failed Tests Details:`);
      this.testResults.details
        .filter(test => test.status === 'FAILED')
        .forEach((test, index) => {
          console.log(`\n   ${index + 1}. ${test.name}:`);
          if (test.error) {
            console.log(`      Error: ${test.error.substring(0, 200)}...`);
          }
        });
    }
    
    // Generate test report file
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        total: this.testResults.total,
        passed: this.testResults.passed,
        failed: this.testResults.failed,
        successRate: ((this.testResults.passed / this.testResults.total) * 100).toFixed(1)
      },
      details: this.testResults.details
    };
    
    fs.writeFileSync(
      path.join(__dirname, 'integration-test-report.json'),
      JSON.stringify(reportData, null, 2)
    );
    
    console.log(`\n📄 Detailed report saved to: src/tests/integration-test-report.json`);
    
    if (this.testResults.failed === 0) {
      console.log('\n🎉 ALL INTEGRATION TESTS PASSED! 🎉');
      console.log('The Medical Survey System is ready for deployment.');
    } else {
      console.log('\n⚠️ Some tests failed. Please review and fix the issues before deployment.');
    }
  }

  async stopServer() {
    if (this.serverProcess) {
      console.log('\n🛑 Stopping test server...');
      this.serverProcess.kill('SIGTERM');
      
      // Wait for graceful shutdown
      await new Promise(resolve => {
        this.serverProcess.on('close', () => {
          console.log('✅ Test server stopped');
          resolve();
        });
        
        // Force kill after 5 seconds
        setTimeout(() => {
          this.serverProcess.kill('SIGKILL');
          resolve();
        }, 5000);
      });
    }
  }
}

// Run integration tests if called directly
if (require.main === module) {
  const runner = new IntegrationTestRunner();
  runner.runAllTests()
    .then(() => {
      console.log('\n🏁 Integration test suite execution completed!');
      process.exit(runner.testResults.failed === 0 ? 0 : 1);
    })
    .catch((error) => {
      console.error('\n💥 Integration test suite execution failed:', error.message);
      process.exit(1);
    });
}

module.exports = IntegrationTestRunner;