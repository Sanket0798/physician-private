require('dotenv').config();
const emailService = require('./src/utils/emailService');

async function testEmailSetup() {
  console.log('🧪 Testing Email Configuration...\n');
  
  // Debug environment variables
  console.log('📋 Environment Variables:');
  console.log('SMTP_HOST:', process.env.SMTP_HOST);
  console.log('SMTP_PORT:', process.env.SMTP_PORT);
  console.log('SMTP_USER:', process.env.SMTP_USER);
  console.log('SMTP_PASS:', process.env.SMTP_PASS ? '***hidden***' : 'NOT SET');
  console.log('');
  
  // Test user data
  const testUser = {
    name: 'Test User',
    email: process.env.ADMIN_NOTIFICATION_EMAIL || 'test@example.com',
    role: 'SalesPerson',
    created_at: new Date()
  };

  try {
    console.log('📧 Sending welcome email...');
    await emailService.sendWelcomeEmail(testUser);
    console.log('✅ Welcome email sent successfully!\n');

    console.log('📧 Sending admin notification...');
    await emailService.sendAdminNewUserNotification(testUser, process.env.ADMIN_NOTIFICATION_EMAIL);
    console.log('✅ Admin notification sent successfully!\n');

    console.log('🎉 All email tests passed! Your SMTP configuration is working correctly.');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('\n🔧 Troubleshooting tips:');
    console.error('1. Check your Outlook password in .env file');
    console.error('2. Verify SMTP settings are correct');
    console.error('3. Make sure your Outlook account allows SMTP access');
    console.error('4. If you have 2FA enabled, you might need an app password');
  }
}

// Run the test
testEmailSetup();