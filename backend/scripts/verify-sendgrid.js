import dotenv from 'dotenv';
import sgMail from '@sendgrid/mail';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root (parent of scripts/)
dotenv.config({ path: path.join(__dirname, '../.env') });

const API_KEY = process.env.SENDGRID_API_KEY;
const SENDER = process.env.GMAIL_SENDER || 'edukart.collective@gmail.com';

console.log('--- SendGrid Verification ---');
console.log(`API Key Present: ${API_KEY ? 'Yes' : 'No'}`);
console.log(`Sender: ${SENDER}`);

if (!API_KEY) {
    console.error('❌ Missing SENDGRID_API_KEY in .env');
    process.exit(1);
}

sgMail.setApiKey(API_KEY);

const msg = {
  to: SENDER, // Send to self
  from: SENDER,
  subject: 'OptiStyle SendGrid Integration Test',
  text: 'This is a test email to verify that SendGrid is correctly integrated into OptiStyle Backend.',
  html: '<strong>This is a test email</strong> to verify that SendGrid is correctly integrated into OptiStyle Backend.',
};

(async () => {
  try {
    await sgMail.send(msg);
    console.log('✅ Email sent successfully!');
    console.log(`Check inbox for: ${SENDER}`);
  } catch (error) {
    console.error('❌ Error sending email:');
    console.error(error);
    if (error.response) {
      console.error(error.response.body);
    }
  }
})();
