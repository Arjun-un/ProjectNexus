const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const nodemailer = require('nodemailer');

const test = async () => {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').trim();
  console.log('Testing SMTP with User:', user || '(missing)');
  console.log('Pass configured:', Boolean(pass));

  if (!user || !pass) {
    console.error('❌ Missing EMAIL_USER or EMAIL_PASS in backend/.env. Set a Gmail address and 16-character Google App Password to enable live SMTP delivery.');
    process.exitCode = 1;
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user,
      pass
    }
  });

  try {
    console.log('Verifying transporter...');
    await transporter.verify();
    console.log('✅ Transporter verified!');

    console.log('Sending email to arjunun1506@gmail.com...');
    const info = await transporter.sendMail({
      from: `"ProjectNexus Governance" <${user}>`,
      to: 'arjunun1506@gmail.com',
      subject: '[ProjectNexus Test] SMTP Verification',
      text: 'Hello Arjun! This is a test email from ProjectNexus to verify your SMTP delivery is working.'
    });

    console.log('✅ Email sent successfully!');
    console.log('Response:', info.response);
    console.log('Message ID:', info.messageId);
    console.log('Accepted:', info.accepted);
    console.log('Rejected:', info.rejected);
  } catch (err) {
    console.error('❌ Error sending mail:', err);
  }
};

test();
