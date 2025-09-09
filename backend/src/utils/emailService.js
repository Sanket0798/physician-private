// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer = require('nodemailer');
const crypto = require('crypto');

class EmailService {
  constructor() {
    // Support both Nodemailer (SMTP) and Resend
    this.provider = process.env.EMAIL_PROVIDER || 'nodemailer'; // 'nodemailer' or 'resend'

    if (this.provider === 'resend') {
      // Resend setup (uncomment and install resend package to use)
      // const { Resend } = require('resend');
      // this.resend = new Resend(process.env.RESEND_API_KEY);
    } else {
      // Nodemailer setup (current implementation)
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    }
  }

  /**
   * Send email using configured provider
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email
   * @param {string} options.subject - Email subject
   * @param {string} options.html - HTML content
   * @param {string} options.text - Plain text content (optional)
   */
  async sendEmail({ to, subject, html, text }) {
    try {
      if (this.provider === 'resend') {
        // Resend implementation
        // const result = await this.resend.emails.send({
        //   from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        //   to: [to],
        //   subject,
        //   html,
        //   text: text || this.stripHtml(html)
        // });
        // console.log(`✅ Email sent successfully to ${to} via Resend:`, result.id);
        // return { success: true, messageId: result.id };
        throw new Error('Resend provider not configured. Install resend package and uncomment code.');
      } else {
        // Nodemailer implementation (current)
        const mailOptions = {
          from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
          to,
          subject,
          html,
          text: text || this.stripHtml(html)
        };

        const result = await this.transporter.sendMail(mailOptions);
        console.log(`✅ Email sent successfully to ${to} via Nodemailer:`, result.messageId);
        return { success: true, messageId: result.messageId };
      }
    } catch (error) {
      console.error(`❌ Failed to send email to ${to}:`, error);
      throw new Error(`Email sending failed: ${error.message}`);
    }
  }

  /**
   * Send welcome email to new user
   * @param {Object} user - User object
   * @param {string} user.email - User email
   * @param {string} user.name - User name
   */
  async sendWelcomeEmail(user) {
    const subject = 'Welcome to Medical Survey System';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to Medical Survey System!</h2>
        <p>Dear ${user.name},</p>
        <p>Thank you for registering with the Medical Survey System. Your account has been created successfully.</p>
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; color: #92400e;">
            <strong>⏳ Account Pending Approval</strong><br>
            Your account is currently pending approval from our administrators. You will receive another email once your account has been approved and you can start using the system.
          </p>
        </div>
        <p>If you have any questions, please don't hesitate to contact our support team.</p>
        <p>Best regards,<br>Medical Survey System Team</p>
      </div>
    `;

    return this.sendEmail({ to: user.email, subject, html });
  }

  /**
   * Send admin notification for new user registration
   * @param {Object} user - User object
   * @param {string} adminEmail - Admin email address
   */
  async sendAdminNewUserNotification(user, adminEmail) {
    const subject = 'New User Registration - Approval Required';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">New User Registration</h2>
        <p>A new user has registered and requires approval:</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Role:</strong> ${user.role}</p>
          <p><strong>Registration Date:</strong> ${new Date(user.created_at).toLocaleString()}</p>
        </div>
        <p>Please log in to the admin dashboard to approve or reject this user.</p>
        <a href="${process.env.FRONTEND_URL}/admin/dashboard" 
           style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Go to Admin Dashboard
        </a>
        <p>Best regards,<br>Medical Survey System</p>
      </div>
    `;

    return this.sendEmail({ to: adminEmail, subject, html });
  }

  /**
   * Send user approval notification
   * @param {Object} user - User object
   */
  async sendUserApprovalEmail(user) {
    const subject = 'Account Approved - Welcome to Medical Survey System';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">Account Approved! 🎉</h2>
        <p>Dear ${user.name},</p>
        <p>Great news! Your Medical Survey System account has been approved and is now active.</p>
        <div style="background-color: #d1fae5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; color: #065f46;">
            <strong>✅ You can now access the system</strong><br>
            Log in with your email and password to start using the Medical Survey System.
          </p>
        </div>
        <a href="${process.env.FRONTEND_URL}/auth" 
           style="background-color: #059669; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Login Now
        </a>
        <p>If you have any questions, please don't hesitate to contact our support team.</p>
        <p>Best regards,<br>Medical Survey System Team</p>
      </div>
    `;

    return this.sendEmail({ to: user.email, subject, html });
  }

  /**
   * Send password reset email
   * @param {Object} user - User object
   * @param {string} resetToken - Password reset token
   */
  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const subject = 'Password Reset Request';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Password Reset Request</h2>
        <p>Dear ${user.name},</p>
        <p>You have requested to reset your password for your Medical Survey System account.</p>
        <div style="background-color: #fef2f2; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; color: #991b1b;">
            <strong>🔒 Security Notice</strong><br>
            This link will expire in 1 hour for security reasons.
          </p>
        </div>
        <a href="${resetUrl}" 
           style="background-color: #dc2626; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Reset Password
        </a>
        <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
        <p>Best regards,<br>Medical Survey System Team</p>
      </div>
    `;

    return this.sendEmail({ to: user.email, subject, html });
  }

  /**
   * Send password reset confirmation email
   * @param {Object} user - User object
   */
  async sendPasswordResetConfirmation(user) {
    const subject = 'Password Successfully Reset';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">Password Successfully Reset</h2>
        <p>Dear ${user.name},</p>
        <p>Your password has been successfully reset for your Medical Survey System account.</p>
        <div style="background-color: #d1fae5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; color: #065f46;">
            <strong>✅ Password Updated</strong><br>
            You can now log in with your new password.
          </p>
        </div>
        <a href="${process.env.FRONTEND_URL}/auth" 
           style="background-color: #059669; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Login Now
        </a>
        <p>If you didn't make this change, please contact our support team immediately.</p>
        <p>Best regards,<br>Medical Survey System Team</p>
      </div>
    `;

    return this.sendEmail({ to: user.email, subject, html });
  }

  /**
   * Generate secure reset token
   * @returns {string} - Secure random token
   */
  generateResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Strip HTML tags from text (fallback for plain text)
   * @param {string} html - HTML string
   * @returns {string} - Plain text
   */
  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '');
  }

  /**
   * Test email configuration
   */
  async testConnection() {
    try {
      if (this.provider === 'resend') {
        // For Resend, we can test by checking API key validity
        // const result = await this.resend.domains.list();
        // console.log('✅ Resend API connection verified successfully');
        // return true;
        console.log('⚠️ Resend connection test not implemented');
        return true;
      } else {
        // Nodemailer SMTP test
        await this.transporter.verify();
        console.log('✅ SMTP connection verified successfully');
        return true;
      }
    } catch (error) {
      console.error(`❌ ${this.provider} connection failed:`, error);
      return false;
    }
  }

  /**
   * Send ZBM assignment notification
   * @param {Object} abmUser - Area Business Manager user object
   * @param {Object} zbmUser - Zonal Business Manager user object
   */
  async sendZBMAssignmentNotification(abmUser, zbmUser) {
    try {
      // Email to ABM
      const abmSubject = 'Zonal Business Manager Assigned';
      const abmHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">ZBM Assignment</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${abmUser.name},</h2>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              A Zonal Business Manager has been assigned to oversee your survey submissions.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">Your Assigned ZBM:</h3>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${zbmUser.name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${zbmUser.email}</p>
            </div>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              From now on, all your survey form submissions will be reviewed by ${zbmUser.name} before proceeding to the Medical Advisor.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/salesperson" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Access Dashboard
              </a>
            </div>
          </div>
          
          <div style="background-color: #333; color: white; padding: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px;">Medical Survey System - Automated Notification</p>
          </div>
        </div>
      `;

      await this.sendEmail({
        to: abmUser.email,
        subject: abmSubject,
        html: abmHtml
      });

      // Email to ZBM
      const zbmSubject = 'New Area Business Manager Assigned';
      const zbmHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">New ABM Assignment</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${zbmUser.name},</h2>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              A new Area Business Manager has been assigned to your oversight.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">Assigned ABM:</h3>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${abmUser.name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${abmUser.email}</p>
            </div>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              You will now receive survey forms from ${abmUser.name} for review and approval before they proceed to the Medical Advisor.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/zbm/dashboard" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Access ZBM Dashboard
              </a>
            </div>
          </div>
          
          <div style="background-color: #333; color: white; padding: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px;">Medical Survey System - Automated Notification</p>
          </div>
        </div>
      `;

      await this.sendEmail({
        to: zbmUser.email,
        subject: zbmSubject,
        html: zbmHtml
      });

      console.log(`✅ ZBM assignment notifications sent successfully`);
      return { success: true };

    } catch (error) {
      console.error('❌ Failed to send ZBM assignment notifications:', error);
      throw error;
    }
  }

  /**
   * Send form submission notification for workflow
   * @param {Object} reviewer - Reviewer user object (ZBM or MA)
   * @param {Object} submitter - Form submitter user object
   * @param {Object} surveyForm - Survey form object
   * @param {string} reviewType - 'ZBM_REVIEW' or 'MA_REVIEW'
   */
  async sendFormSubmissionNotification(reviewer, submitter, surveyForm, reviewType) {
    try {
      const isZBMReview = reviewType === 'ZBM_REVIEW';
      const reviewerTitle = isZBMReview ? 'Zonal Business Manager' : 'Medical Advisor';
      const dashboardUrl = isZBMReview ? '/zbm/dashboard' : '/ma/dashboard';

      const subject = `New Survey Form for ${reviewerTitle} Review`;
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Form Review Required</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${reviewer.name},</h2>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              A new survey form has been submitted for your review as ${reviewerTitle}.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">Form Details:</h3>
              <p style="margin: 5px 0;"><strong>Form ID:</strong> ${surveyForm.form_id}</p>
              <p style="margin: 5px 0;"><strong>Submitted by:</strong> ${submitter.name}</p>
              <p style="margin: 5px 0;"><strong>Physician:</strong> ${surveyForm.physician?.name || 'N/A'}</p>
              <p style="margin: 5px 0;"><strong>Hospital:</strong> ${surveyForm.hospital?.name || 'N/A'}</p>
              <p style="margin: 5px 0;"><strong>Submitted on:</strong> ${new Date(surveyForm.created_at).toLocaleDateString()}</p>
            </div>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Please review the form and take appropriate action (approve or reject) at your earliest convenience.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}${dashboardUrl}" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Review Form
              </a>
            </div>
          </div>
          
          <div style="background-color: #333; color: white; padding: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px;">Medical Survey System - Automated Notification</p>
          </div>
        </div>
      `;

      await this.sendEmail({
        to: reviewer.email,
        subject: subject,
        html: html
      });

      console.log(`✅ Form submission notification sent to ${reviewerTitle}`);
      return { success: true };

    } catch (error) {
      console.error('❌ Failed to send form submission notification:', error);
      throw error;
    }
  }

  /**
   * Send review result notification
   * @param {Object} submitter - Original form submitter
   * @param {Object} reviewer - Reviewer who made the decision
   * @param {Object} surveyForm - Survey form object
   * @param {string} action - 'approve' or 'reject'
   * @param {string} comments - Review comments
   */
  async sendReviewResultNotification(submitter, reviewer, surveyForm, action, comments) {
    try {
      const isApproved = action === 'approve';
      const subject = `Survey Form ${isApproved ? 'Approved' : 'Rejected'} - Form #${surveyForm.form_id}`;
      
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: ${isApproved ? 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)' : 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)'}; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Form ${isApproved ? 'Approved' : 'Rejected'}</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${submitter.name},</h2>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Your survey form has been ${isApproved ? 'approved' : 'rejected'} by ${reviewer.name}.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${isApproved ? '#4CAF50' : '#f44336'};">
              <h3 style="color: #333; margin-top: 0;">Review Details:</h3>
              <p style="margin: 5px 0;"><strong>Form ID:</strong> ${surveyForm.form_id}</p>
              <p style="margin: 5px 0;"><strong>Reviewed by:</strong> ${reviewer.name}</p>
              <p style="margin: 5px 0;"><strong>Status:</strong> ${isApproved ? 'Approved' : 'Rejected'}</p>
              ${comments ? `<p style="margin: 5px 0;"><strong>Comments:</strong> ${comments}</p>` : ''}
            </div>
            
            ${isApproved ? 
              '<p style="color: #666; font-size: 16px; line-height: 1.6;">Your form will now proceed to the next stage of review.</p>' :
              '<p style="color: #666; font-size: 16px; line-height: 1.6;">Please review the comments and make necessary corrections before resubmitting.</p>'
            }
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/salesperson" 
                 style="background: ${isApproved ? '#4CAF50' : '#f44336'}; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                View Dashboard
              </a>
            </div>
          </div>
          
          <div style="background-color: #333; color: white; padding: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px;">Medical Survey System - Automated Notification</p>
          </div>
        </div>
      `;

      await this.sendEmail({
        to: submitter.email,
        subject: subject,
        html: html
      });

      console.log(`✅ Review result notification sent to ${submitter.name}`);
      return { success: true };

    } catch (error) {
      console.error('❌ Failed to send review result notification:', error);
      throw error;
    }
  }

  /**
   * Send final review result notification to both ABM and ZBM
   * @param {Object} abmUser - Area Business Manager
   * @param {Object} zbmUser - Zonal Business Manager
   * @param {Object} medicalAdvisor - Medical Advisor who made final decision
   * @param {Object} surveyForm - Survey form object
   * @param {string} action - 'approve' or 'reject'
   * @param {string} comments - Review comments
   */
  async sendFinalReviewResultNotification(abmUser, zbmUser, medicalAdvisor, surveyForm, action, comments) {
    try {
      const isApproved = action === 'approve';
      const subject = `Final Decision: Survey Form ${isApproved ? 'Approved' : 'Rejected'} - Form #${surveyForm.form_id}`;
      
      const createHtml = (recipientName) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: ${isApproved ? 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)' : 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)'}; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Final Decision: ${isApproved ? 'Approved' : 'Rejected'}</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${recipientName},</h2>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              The Medical Advisor has made the final decision on survey form #${surveyForm.form_id}.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${isApproved ? '#4CAF50' : '#f44336'};">
              <h3 style="color: #333; margin-top: 0;">Final Review Details:</h3>
              <p style="margin: 5px 0;"><strong>Form ID:</strong> ${surveyForm.form_id}</p>
              <p style="margin: 5px 0;"><strong>Medical Advisor:</strong> ${medicalAdvisor.name}</p>
              <p style="margin: 5px 0;"><strong>Final Status:</strong> ${isApproved ? 'APPROVED' : 'REJECTED'}</p>
              <p style="margin: 5px 0;"><strong>Original Submitter:</strong> ${abmUser.name}</p>
              ${comments ? `<p style="margin: 5px 0;"><strong>Medical Advisor Comments:</strong> ${comments}</p>` : ''}
            </div>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              ${isApproved ? 
                'This form has been fully approved and is now complete in the system.' :
                'This form has been rejected by the Medical Advisor. Please review the feedback and coordinate with the ABM for any necessary actions.'
              }
            </p>
          </div>
          
          <div style="background-color: #333; color: white; padding: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px;">Medical Survey System - Final Decision Notification</p>
          </div>
        </div>
      `;

      // Send to ABM
      await this.sendEmail({
        to: abmUser.email,
        subject: subject,
        html: createHtml(abmUser.name)
      });

      // Send to ZBM if exists
      if (zbmUser) {
        await this.sendEmail({
          to: zbmUser.email,
          subject: subject,
          html: createHtml(zbmUser.name)
        });
      }

      console.log(`✅ Final review result notifications sent`);
      return { success: true };

    } catch (error) {
      console.error('❌ Failed to send final review result notifications:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();