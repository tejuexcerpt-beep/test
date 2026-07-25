const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.SMTP_USER) {
    console.log(`📧 [Email Mock] To: ${to}, Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({
    from: `"SMaRT Simulator" <${process.env.SMTP_USER}>`,
    to, subject, text, html,
  });
};

module.exports = sendEmail;
