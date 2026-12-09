import nodemailer from 'nodemailer';

const createTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
};

export const sendInquiryNotificationEmail = async ({ inquiry, recipientEmail }) => {
  const to = recipientEmail || process.env.COMPANY_NOTIFICATION_EMAIL;
  const transporter = createTransporter();
  if (!transporter || !to) {
    return { sent: false, reason: 'SMTP or notification email not configured' };
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const isQuote = inquiry.type === 'quote';
  const subject = `[${inquiry.inquiryNumber}] New ${isQuote ? 'Quote Request' : 'Contact Inquiry'} from ${inquiry.companyName || inquiry.fullName}`;

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; color: #303B46; max-width: 640px; border: 1px solid #E3E8ED; border-radius: 6px; overflow: hidden;">
      <div style="background: #183153; color: #FFFFFF; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Chembros Lifesciences — New ${isQuote ? 'Quote Request' : 'Inquiry'}</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #D4DCE6;">Reference: ${inquiry.inquiryNumber}</p>
      </div>
      <div style="padding: 20px 24px; background: #FFFFFF;">
        <p style="margin: 0 0 12px;"><strong>Contact:</strong> ${inquiry.fullName}</p>
        <p style="margin: 0 0 12px;"><strong>Company:</strong> ${inquiry.companyName || 'Not specified'}</p>
        <p style="margin: 0 0 12px;"><strong>Email:</strong> ${inquiry.email}</p>
        <p style="margin: 0 0 12px;"><strong>Phone:</strong> ${inquiry.phone || 'Not specified'}</p>
        ${inquiry.productName ? `<p style="margin: 0 0 12px;"><strong>Product:</strong> ${inquiry.productName}</p>` : ''}
        ${inquiry.requiredQuantity ? `<p style="margin: 0 0 12px;"><strong>Required Quantity:</strong> ${inquiry.requiredQuantity}</p>` : ''}
        ${inquiry.subject ? `<p style="margin: 0 0 12px;"><strong>Subject:</strong> ${inquiry.subject}</p>` : ''}
        ${inquiry.projectRequirements ? `<p style="margin: 0 0 12px;"><strong>Project Requirements:</strong><br/>${inquiry.projectRequirements}</p>` : ''}
        ${inquiry.message ? `<p style="margin: 0 0 12px;"><strong>Message:</strong><br/>${inquiry.message}</p>` : ''}
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({ from, to, subject, html });
    return { sent: true };
  } catch (err) {
    console.warn('Inquiry email send warning:', err.message);
    return { sent: false, reason: err.message };
  }
};

export const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const transporter = createTransporter();
  if (!transporter) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Password reset link for ${to}: ${resetUrl}`);
    }
    return { sent: false, reason: 'SMTP not configured' };
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await transporter.sendMail({
    from,
    to,
    subject: 'Chembros Lifesciences Admin — Password Reset Request',
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #303B46; max-width: 560px; border: 1px solid #E3E8ED; border-radius: 6px; padding: 24px;">
        <h2 style="color: #183153; margin-top: 0;">Password Reset Request</h2>
        <p>Hello ${name || 'Administrator'},</p>
        <p>A password reset was requested for your Chembros Lifesciences admin account. Use the link below within 15 minutes to set a new password:</p>
        <p style="margin: 20px 0;"><a href="${resetUrl}" style="background: #315B85; color: #FFFFFF; padding: 10px 18px; text-decoration: none; border-radius: 4px; display: inline-block;">Reset Password</a></p>
        <p style="font-size: 13px; color: #687583;">If you did not request this change, you can safely ignore this message.</p>
      </div>
    `
  });
  return { sent: true };
};
