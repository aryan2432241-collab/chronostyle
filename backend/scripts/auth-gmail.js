import { OAuth2Client } from 'google-auth-library';
import readline from 'readline';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load env vars
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const CLIENT_ID = process.env.GMAIL_CLIENT_ID;
const CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET;
const REDIRECT_URI = 'https://developers.google.com/oauthplayground'; 

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ Missing GMAIL_CLIENT_ID or GMAIL_CLIENT_SECRET in .env file.');
  console.log('Please add them to your backend/.env file first.');
  process.exit(1);
}

const oAuth2Client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent' // Force to get refresh_token
});

console.log('\n=== Gmail OAuth2 Token Generator ===\n');
console.log('1. Ensure you have added "https://developers.google.com/oauthplayground" to your Authorized Redirect URIs in Google Cloud Console.');
console.log('2. Visit this URL to authorize:');
console.log(`\n${authUrl}\n`);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('3. Enter the authorization code here: ', async (code) => {
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    console.log('\n✅ Authorization successful!');
    console.log('\nAdd this to your .env file or Render Environment Variables:');
    console.log('-------------------------------------------------------');
    console.log(`GMAIL_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log('-------------------------------------------------------');
    
    if (!tokens.refresh_token) {
        console.warn('⚠️ No refresh token returned. You might need to revoke access to the app in your Google Account permissions and try again.');
    } else {
        console.log('Refreshed Token acquired successfully. You can now send emails via Gmail OAuth.');
    }
  } catch (error) {
    console.error('\n❌ Error retrieving access token:', error.message);
  }
  rl.close();
});
