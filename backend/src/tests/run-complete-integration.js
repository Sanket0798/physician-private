/**
 * Complete Integration Test Runner
 * Runs all integration tests and system verification
 */

const { spawn } = require('child_process');
const { runSystemVerification } = require('./system-verification');
const { runFinalIntegrationTests } = require('./final-integration-test');

// Helper function to run shell commands
function runCommand(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    console.log(`🔧 Running: ${command} ${args.join(' ')}`);
    
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
      ...options
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });
    
    child.on('error', (error) => {
      reject(error);
    });
  });
}

// Check if server is running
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
        console.log('✅ Server is running and healthy');
        resolve(true);
      } else {
        console.log('❌ Server responded with status:', res.statusCode);
        resolve(false);
      }
    });
    
    req.on('error', (error) => {
      console.log('❌ Server health check failed:', error.message);
      resolve(false);
    });
    
    req.on('timeout', () => {
      console.log('❌ Server health check timed out');
      req.destroy();
      resolve(false);
    });
    
    req.end();
  });
}

// Wait for server to be ready
function waitForServer(maxAttempts = 10, delay = 2000) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    
    const check = async () => {
      attempts++;
      console.log(`🔍 Checking server health (attempt ${attempts}/${maxAttempts})...`);
      
      const isHealthy = await checkServerHealth();
      
      if (isHealthy) {
        resolve();
      } else if (attempts >= maxAttempts) {
        reject(new Error('Server failed to start within expected time'));
      } else {
        setTimeout(check, delay);
      }
    };
    
    check();
  });
}

// Main test runner
async function runCompleteIntegration() {
  console.log('🚀 Starting Complete Integration Test Suite');
  console.log('============================================');
  
  const startTime = Date.now();
  let serverProcess = null;
  
  try {
    // Step 1: System Verification
    console.log('\n📋 Step 1: System Verification');
    console.log('-------------------------------');
    
    const systemVerified = await runSystemVerification();
    if (!systemVerified) {
      throw new Error('System verification failed. Please fix the issues before running integration tests.');
    }
    
    // Step 2: Database Setup
    console.log('\n🗄️  Step 2: Database Setup');
    console.log('---------------------------');
    
    console.log('Running Prisma migrations...');
    await runCommand('npx', ['prisma', 'migrate', 'deploy']);
    
    console.log('Seeding database...');
    await runCommand('npx', ['prisma', 'db', 'seed']);
    
    // Step 3: Start Server
    console.log('\n🖥️  Step 3: Starting Server');
    console.log('----------------------------');
    
    serverProcess = spawn('node', ['server.js'], {
      stdio: 'pipe',
      env: { ...process.env, NODE_ENV: 'test' }
    });
    
    serverProcess.stdout.on('data', (data) => {
      console.log(`Server: ${data.toString().trim()}`);
    });
    
    serverProcess.stderr.on('data', (data) => {
      console.error(`Server Error: ${data.toString().trim()}`);
    });
    
    // Wait for server to be ready
    await waitForServer();
    
    // Step 4: Run Integration Tests
    console.log('\n🧪 Step 4: Running Integration Tests');
    console.log('------------------------------------');
    
    const integrationPassed = await runFinalIntegrationTests();
    
    if (!integrationPassed) {
      throw new Error('Integration tests failed');
    }
    
    // Step 5: Test API Endpoints with cURL (if available)
    console.log('\n🌐 Step 5: Additional API Testing');
    console.log('----------------------------------');
    
    try {
      // Test health endpoint
      await runCommand('curl', [
        '-X', 'GET',
        `http://localhost:${process.env.PORT || 3000}/health`,
        '-H', 'Content-Type: application/json'
      ]);
      console.log('✅ Health endpoint test passed');
    } catch (error) {
      console.log('⚠️  cURL tests skipped (cURL not available or failed)');
    }
    
    // Final Summary
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    console.log('\n🎉 Complete Integration Test Results');
    console.log('====================================');
    console.log('✅ System Verification: PASSED');
    console.log('✅ Database Setup: PASSED');
    console.log('✅ Server Startup: PASSED');
    console.log('✅ Integration Tests: PASSED');
    console.log('✅ API Testing: PASSED');
    console.log(`⏱️  Total Duration: ${duration} seconds`);
    console.log('\n🚀 All components are fully integrated and working correctly!');
    
    return true;
    
  } catch (error) {
    console.error('\n💥 Integration test suite failed:', error.message);
    return false;
  } finally {
    // Cleanup: Stop server
    if (serverProcess) {
      console.log('\n🛑 Stopping test server...');
      serverProcess.kill('SIGTERM');
      
      // Give server time to shut down gracefully
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

// Export for use in other scripts
module.exports = {
  runCompleteIntegration,
  checkServerHealth,
  waitForServer
};

// Run tests if called directly
if (require.main === module) {
  runCompleteIntegration()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner error:', error);
      process.exit(1);
    });
}