/**
 * emailService.js
 * Nodemailer email service with HTML templates for all FlowDesk email types.
 * Supports: welcome, invoice sent, invoice reminder, password reset, file delivered, revision requested.
 */

const nodemailer = require('nodemailer');

// ── Transporter Setup ────────────────────────────────────────────────────────
let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT, 10) || 587,
      secure: parseInt(process.env.EMAIL_PORT, 10) === 465, // SSL on port 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production',
      },
    });
  }
  return transporter;
};

// ── Shared HTML Layout ───────────────────────────────────────────────────────
const emailWrapper = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FlowDesk</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f8f9fa; color: #333; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 32px 40px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
    .body { padding: 40px; }
    .body h2 { color: #1a1a2e; font-size: 22px; margin-top: 0; }
    .body p { color: #555; line-height: 1.7; font-size: 15px; }
    .btn { display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #fff !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 20px 0; }
    .divider { border: none; border-top: 1px solid #eee; margin: 30px 0; }
    .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .table th { background: #f8f9fa; padding: 12px 16px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; border-bottom: 2px solid #eee; }
    .table td { padding: 12px 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
    .table .total { font-weight: 700; font-size: 16px; color: #1a1a2e; }
    .footer { background: #f8f9fa; padding: 24px 40px; text-align: center; }
    .footer p { color: #aaa; font-size: 12px; margin: 4px 0; }
    .highlight-box { background: #f0f0ff; border-left: 4px solid #6366f1; padding: 16px 20px; border-radius: 0 8px 8px 0; margin: 20px 0; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>FlowDesk</h1>
      <p>Freelancer CRM & Business Management</p>
    </div>
    ${content}
    <div class="footer">
      <p>© ${new Date().getFullYear()} FlowDesk. All rights reserved.</p>
      <p>This email was sent by FlowDesk. If you have questions, reply to this email.</p>
    </div>
  </div>
</body>
</html>
`;

// ── Email Templates ──────────────────────────────────────────────────────────

const templates = {
  welcome: (data) => emailWrapper(`
    <div class="body">
      <h2>Welcome to FlowDesk, ${data.name}! 🎉</h2>
      <p>We're thrilled to have you on board. FlowDesk is your all-in-one CRM to manage clients, projects, invoices, and grow your freelance business.</p>
      <div class="highlight-box">
        <strong>Here's what you can do:</strong>
        <ul style="margin: 8px 0; padding-left: 20px; color: #555;">
          <li>Manage clients and communication</li>
          <li>Track projects and deadlines</li>
          <li>Create and send professional invoices</li>
          <li>Manage your sales pipeline</li>
        </ul>
      </div>
      <a href="${process.env.CLIENT_URL}/dashboard" class="btn">Go to Dashboard →</a>
      <hr class="divider" />
      <p>If you didn't create this account, please ignore this email.</p>
    </div>
  `),

  verifyEmail: (data) => emailWrapper(`
    <div class="body">
      <h2>Verify Your Email Address</h2>
      <p>Hi ${data.name}, thanks for signing up! Please verify your email address to activate your account.</p>
      <a href="${data.verifyUrl}" class="btn">Verify Email Address →</a>
      <hr class="divider" />
      <p style="font-size: 13px; color: #888;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
    </div>
  `),

  passwordReset: (data) => emailWrapper(`
    <div class="body">
      <h2>Reset Your Password</h2>
      <p>Hi ${data.name}, we received a request to reset your FlowDesk password. Click the button below to create a new password:</p>
      <a href="${data.resetUrl}" class="btn">Reset Password →</a>
      <hr class="divider" />
      <div class="highlight-box">
        <strong>⚠️ Security Note:</strong> This link expires in <strong>1 hour</strong>. If you didn't request a password reset, please ignore this email — your account is safe.
      </div>
    </div>
  `),

  invoiceSent: (data) => emailWrapper(`
    <div class="body">
      <h2>Invoice from ${data.freelancerName}</h2>
      <p>Hi ${data.clientName}, you have received a new invoice from <strong>${data.freelancerName}</strong>.</p>
      <table class="table">
        <tr><th>Invoice #</th><th>Amount Due</th><th>Due Date</th></tr>
        <tr>
          <td>${data.invoiceNumber}</td>
          <td><strong>${data.currency} ${data.total.toLocaleString()}</strong></td>
          <td>${data.dueDate ? new Date(data.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Upon receipt'}</td>
        </tr>
      </table>
      ${data.notes ? `<div class="highlight-box"><strong>Note from ${data.freelancerName}:</strong><br/>${data.notes}</div>` : ''}
      <a href="${process.env.CLIENT_URL}/invoices/view/${data.invoiceId}" class="btn">View Invoice →</a>
    </div>
  `),

  invoiceReminder: (data) => emailWrapper(`
    <div class="body">
      <h2>Payment Reminder — Invoice ${data.invoiceNumber}</h2>
      <p>Hi ${data.clientName}, this is a friendly reminder that the following invoice is ${data.isOverdue ? '<strong style="color:#ef4444">overdue</strong>' : 'due soon'}:</p>
      <table class="table">
        <tr><th>Invoice #</th><th>Amount Due</th><th>Due Date</th></tr>
        <tr>
          <td>${data.invoiceNumber}</td>
          <td><strong>${data.currency} ${data.amountDue.toLocaleString()}</strong></td>
          <td style="color:${data.isOverdue ? '#ef4444' : '#333'}">${new Date(data.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
        </tr>
      </table>
      <a href="${process.env.CLIENT_URL}/invoices/view/${data.invoiceId}" class="btn">Pay Now →</a>
    </div>
  `),

  fileDelivered: (data) => emailWrapper(`
    <div class="body">
      <h2>Your Files Are Ready! 📁</h2>
      <p>Hi ${data.clientName}, <strong>${data.freelancerName}</strong> has delivered files for your project: <strong>${data.projectTitle}</strong>.</p>
      <div class="highlight-box">
        <strong>File delivered:</strong> ${data.fileName}
      </div>
      <p>You can view and download your files by clicking the button below.</p>
      <a href="${process.env.CLIENT_URL}/projects/${data.projectId}/files" class="btn">View Files →</a>
    </div>
  `),

  revisionRequested: (data) => emailWrapper(`
    <div class="body">
      <h2>New Revision Request Received</h2>
      <p>Hi ${data.freelancerName}, a revision has been requested for project: <strong>${data.projectTitle}</strong>.</p>
      <div class="highlight-box">
        <strong>Revision #${data.revisionNumber}:</strong> ${data.revisionTitle}<br/>
        <p style="margin: 8px 0 0; font-size: 14px;">${data.description || 'No additional description provided.'}</p>
      </div>
      <a href="${process.env.CLIENT_URL}/projects/${data.projectId}/revisions/${data.revisionId}" class="btn">View Revision →</a>
    </div>
  `),
};

// ── Core Send Function ────────────────────────────────────────────────────────

/**
 * sendEmail - Core function to send an email
 * @param {object} options - { to, subject, html, attachments? }
 */
const sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'FlowDesk <noreply@flowdesk.app>',
    to: options.to,
    subject: options.subject,
    html: options.html,
  };

  if (options.attachments) {
    mailOptions.attachments = options.attachments;
  }

  try {
    const info = await getTransporter().sendMail(mailOptions);
    console.log(`📧 Email sent to ${options.to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Email failed to ${options.to}:`, error.message);
    throw error;
  }
};

// ── Public Email Functions ───────────────────────────────────────────────────

const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Welcome to FlowDesk! 🚀',
    html: templates.welcome({ name: user.name }),
  });

const sendVerificationEmail = (user, verifyUrl) =>
  sendEmail({
    to: user.email,
    subject: 'Verify your FlowDesk email address',
    html: templates.verifyEmail({ name: user.name, verifyUrl }),
  });

const sendPasswordResetEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'FlowDesk: Reset your password',
    html: templates.passwordReset({ name: user.name, resetUrl }),
  });

const sendInvoiceEmail = (data, pdfBuffer = null) => {
  const attachments = pdfBuffer
    ? [{ filename: `Invoice-${data.invoiceNumber}.pdf`, content: pdfBuffer, contentType: 'application/pdf' }]
    : [];

  return sendEmail({
    to: data.clientEmail,
    subject: `Invoice ${data.invoiceNumber} from ${data.freelancerName}`,
    html: templates.invoiceSent(data),
    attachments,
  });
};

const sendInvoiceReminderEmail = (data) =>
  sendEmail({
    to: data.clientEmail,
    subject: `Payment Reminder: Invoice ${data.invoiceNumber}`,
    html: templates.invoiceReminder(data),
  });

const sendFileDeliveredEmail = (data) =>
  sendEmail({
    to: data.clientEmail,
    subject: `Files Delivered: ${data.projectTitle}`,
    html: templates.fileDelivered(data),
  });

const sendRevisionRequestedEmail = (data) =>
  sendEmail({
    to: data.freelancerEmail,
    subject: `New Revision Request: ${data.projectTitle}`,
    html: templates.revisionRequested(data),
  });

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendInvoiceEmail,
  sendInvoiceReminderEmail,
  sendFileDeliveredEmail,
  sendRevisionRequestedEmail,
};
