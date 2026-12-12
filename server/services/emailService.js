import nodemailer from 'nodemailer';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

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

export const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const transporter = createTransporter();
  if (!transporter) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const safeName = escapeHtml(name || 'Administrator');
  const safeResetUrl = escapeHtml(resetUrl);

  await transporter.sendMail({
    from,
    to,
    subject: 'Chembros Pharma Admin — Password Reset Request',
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #1F2430; max-width: 560px; border: 1px solid #E4E7EC; border-radius: 6px; padding: 24px;">
        <h2 style="color: #1F2430; margin-top: 0;">Password Reset Request</h2>
        <p>Hello ${safeName},</p>
        <p>A password reset was requested for your Chembros Pharma admin account. Use the link below within 15 minutes to set a new password:</p>
        <p style="margin: 20px 0;"><a href="${safeResetUrl}" style="background: #D7262E; color: #FFFFFF; padding: 10px 18px; text-decoration: none; border-radius: 4px; display: inline-block;">Reset Password</a></p>
        <p style="font-size: 13px; color: #5B6270;">If you did not request this change, you can safely ignore this message.</p>
      </div>
    `
  });
  return { sent: true };
};
