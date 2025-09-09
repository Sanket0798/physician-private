require('dotenv').config();
const emailService = require('../src/utils/emailService');
const colors = require('colors');

async function testEmailConfiguration() {
  console.log('🧪 Testing Email Configuration...'.yellow);
  console.log('================================'.gray);

  // Check environment variables
  console.log('\n📋 Environment Variables:'.cyan);
  console.log(`SMTP_HOST: ${process.env.SMTP_HOST || 'Not set'}`.gray);
  console.log(`SMTP_PORT: ${process.env.SMTP_PORT || 'Not set'}`.gray);
  console.log(`SMTP_SECURE: ${process.env.SMTP_SECURE || 'Not set'}`.gray);
  console.log(`SMTP_USER: ${process.env.SMTP_USER || 'Not set'}`.gray);
  console.log(`SMTP_PASS: ${process.env.SMTP_PASS ? '***hidden***' : 'Not set'}`.gray);
  console.log(`FROM_EMAIL: ${process.env.FROM_EMAIL || 'Not set'}`.gray);
  console.log(`FROM_NAME: ${process.env.FROM_NAME || 'Not set'}`.gray);

  // Test SMTP connection
  console.log('\n🔌 Testing SMTP Connection...'.cyan);
  try {
    const connectionTest = await emailService.testConnection();
    if (connectionTest) {
      console.log('✅ SMTP connection successful!'.green);
    } else {
      console.log('❌ SMTP connection failed!'.red);
      return;
    }
  } catch (error) {
    console.error('❌ SMTP connection error:'.red, error.message);
    return;
  }

  // Test sending a sample email (optional)
  const testEmail = process.argv[2];
  if (testEmail) {
    console.log(`\n📧 Sending test email to: ${testEmail}`.cyan);
    try {
      await emailService.sendEmail({
        to: testEmail,
        subject: 'Medical Survey System - Email Configuration Test',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Email Configuration Test</h2>
            <p>This is a test email to verify that your SMTP configuration is working correctly.</p>
            <div style="background-color: #d1fae5; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p style="margin: 0; color: #065f46;">
                <strong>✅ Success!</strong><br>
                Your email configuration is working properly.
              </p>
            </div>
            <p>Timestamp: ${new Date().toISOString()}</p>
            <p>Best regards,<br>Medical Survey System</p>
          </div>
        `
      });
      console.log('✅ Test email sent successfully!'.green);
    } catch (error) {
      console.error('❌ Failed to send test email:'.red, error.message);
    }
  } else {
    console.log('\n💡 To send a test email, run:'.yellow);
    console.log('node scripts/test-email-config.js your-email@example.com'.gray);
  }

  console.log('\n🎉 Email configuration test completed!'.green);
}

// Run the test
testEmailConfiguration()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test failed:'.red, error);
    process.exit(1);
  });