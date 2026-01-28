
import { updateSystemSettings } from '../services/db.js';

const run = async () => {
    console.log('🔧 Enabling Email Automation...');
    try {
        await updateSystemSettings({
            emailAutomation: {
                enabled: true,
                birthdayEnabled: true,
                anniversaryEnabled: true
            }
        });
        console.log('✅ Success! Email Automation has been ENABLED in the database.');
        console.log('The scheduler will now run daily, and profile updates will trigger instant wishes.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Failed to update settings:', error);
        process.exit(1);
    }
};

run();
