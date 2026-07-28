import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  await transporter.sendMail({
    from: `"CineBee" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Reset your CineBee password',
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0a0d1f; color: #ffffff; border-radius: 12px;">
        <h2 style="color: #f0b429; margin-bottom: 4px;">🐝 CineBee</h2>
        <p>We received a request to reset your password. Click the button below to choose a new one — this link expires in 1 hour.</p>
        <p style="text-align: center; margin: 28px 0;">
          <a href="${resetUrl}" style="background: #f0b429; color: #0a0d1f; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700;">Reset Password</a>
        </p>
        <p style="color: #9fb3c8; font-size: 0.85rem;">If you didn't request this, you can safely ignore this email — your password won't change.</p>
      </div>
    `,
  });
}
