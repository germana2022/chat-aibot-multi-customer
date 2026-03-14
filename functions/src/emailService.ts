import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '1025'),
  secure: false,
});

export async function sendPasswordResetEmail(to: string, resetLink: string): Promise<void> {
  await transporter.sendMail({
    from: '"App Support" <no-reply@app.com>',
    to,
    subject: 'Password Reset Request',
    text: `Reset your password: ${resetLink}\n\nLink expires in 30 minutes.`,
    html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p><p>Expires in 30 minutes.</p>`,
  });
}
