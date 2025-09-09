# SMTP Integration Setup Guide

This guide will help you set up SMTP email functionality for the Medical Survey System.

## 🚀 Quick Setup

### 1. Install Dependencies

The required dependencies have been added to `package.json`. Install them:

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Update your `.env` file with SMTP configuration:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=your-email@gmail.com
FROM_NAME=Medical Survey System

# Frontend URL for email links
FRONTEND_URL=http://localhost:5173
```

### 3. Database Migration

Add password reset fields to the database:

```bash
node scripts/add-password-reset-fields.js
```

Or run Prisma migration:

```bash
npx prisma migrate dev --name add-password-reset-fields
```

### 4. Test Email Configuration

Test your SMTP setup:

```bash
# Test connection only
node scripts/test-email-config.js

# Test connection and send test email
node scripts/test-email-config.js your-email@example.com
```

## 📧 Email Provider Setup

### Gmail Setup (Recommended)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
   - Use this password in `SMTP_PASS`

3. **Environment Configuration**:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-16-character-app-password
FROM_EMAIL=your-gmail@gmail.com
FROM_NAME=Medical Survey System
```

### Outlook/Hotmail Setup

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
FROM_EMAIL=your-email@outlook.com
FROM_NAME=Medical Survey System
```

### Custom SMTP Server

```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASS=your-password
FROM_EMAIL=noreply@yourdomain.com
FROM_NAME=Medical Survey System
```

## 🔧 Features Implemented

### 1. User Registration Flow
- **Welcome Email**: Sent to new users upon registration
- **Admin Notification**: Notifies SuperAdmin of pending approvals
- **Approval Email**: Sent when user is approved by admin

### 2. Password Reset Flow
- **Forgot Password**: Secure token-based password reset
- **Reset Confirmation**: Confirmation email after successful reset
- **Token Expiration**: 1-hour expiry for security

### 3. System Notifications
- **Account Status Changes**: Approval/rejection notifications
- **Security Alerts**: Password change confirmations

## 📝 API Endpoints

### New Authentication Endpoints

```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "password": "new-password"
}
```

## 🧪 Testing

### Manual Testing

1. **Test User Registration**:
   ```bash
   curl -X POST http://localhost:8080/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "firstName": "Test",
       "lastName": "User",
       "password": "password123"
     }'
   ```

2. **Test Forgot Password**:
   ```bash
   curl -X POST http://localhost:8080/api/auth/forgot-password \
     -H "Content-Type: application/json" \
     -d '{"email": "test@example.com"}'
   ```

### Automated Testing

Run the email configuration test:

```bash
node scripts/test-email-config.js your-test-email@example.com
```

## 🔒 Security Considerations

### Email Security
- **App Passwords**: Use app-specific passwords, not main account passwords
- **Environment Variables**: Never commit SMTP credentials to version control
- **Token Expiry**: Password reset tokens expire in 1 hour
- **Rate Limiting**: Consider implementing rate limiting for email endpoints

### Production Recommendations
- **Dedicated Email Service**: Use services like SendGrid, Mailgun, or AWS SES
- **Domain Authentication**: Set up SPF, DKIM, and DMARC records
- **SSL/TLS**: Use secure connections (SMTP_SECURE=true for port 465)
- **Monitoring**: Monitor email delivery rates and failures

## 🚨 Troubleshooting

### Common Issues

1. **"Authentication failed"**
   - Check username/password
   - Enable "Less secure app access" (Gmail) or use App Password
   - Verify 2FA is enabled and App Password is generated

2. **"Connection timeout"**
   - Check SMTP_HOST and SMTP_PORT
   - Verify firewall settings
   - Try different ports (587, 465, 25)

3. **"Email not received"**
   - Check spam/junk folders
   - Verify FROM_EMAIL is valid
   - Check email provider's sending limits

4. **"Invalid token" for password reset**
   - Check token hasn't expired (1 hour limit)
   - Verify token is copied correctly from email
   - Check database for reset_token and reset_token_expires fields

### Debug Mode

Enable detailed logging by setting:

```env
NODE_ENV=development
```

This will show detailed SMTP connection and email sending logs.

## 📊 Email Templates

All email templates are responsive and include:
- Professional styling
- Clear call-to-action buttons
- Security notices where appropriate
- Consistent branding

Templates can be customized in `src/utils/emailService.js`.

## 🔄 Migration from Existing System

If you have an existing system without SMTP:

1. **Backup Database**: Always backup before migrations
2. **Run Migration Script**: `node scripts/add-password-reset-fields.js`
3. **Update Environment**: Add SMTP configuration to `.env`
4. **Test Thoroughly**: Test all email flows before production deployment

## 📈 Monitoring and Analytics

Consider implementing:
- Email delivery tracking
- Open/click rate monitoring
- Failed delivery alerts
- User engagement metrics

## 🆘 Support

For issues with SMTP integration:
1. Check this guide first
2. Verify environment configuration
3. Test with the provided scripts
4. Check application logs for detailed error messages

---

*Last updated: August 2025*