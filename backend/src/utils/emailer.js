const nodemailer = require('nodemailer');
const nodemailerEthereal = require('nodemailer');

let transporter;

async function createTransporter() {
  // Create a test account
  const testAccount = await nodemailerEthereal.createTestAccount();

  // Create transporter using Ethereal SMTP
  transporter = nodemailerEthereal.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure, 
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  console.log("Ethereal test account created:");
  console.log("User:", testAccount.user);
  console.log("Pass:", testAccount.pass);
}

async function sendResetEmail({ to, subject, html, text }) {
  if (!transporter) await createTransporter();

  const info = await transporter.sendMail({
    from: '"Password Reset" <no-reply@example.com>',
    to,
    subject,
    text,
    html
  });

  console.log("Preview URL:", nodemailerEthereal.getTestMessageUrl(info));
  return info;
}

module.exports = { sendResetEmail };