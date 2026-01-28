import { Request, Response } from 'express';
import { sendWelcomeEmail, sendEyeTestCertificateEmail } from '../services/emailService.js';

export const sendWelcome = async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body as { name?: string; email?: string };

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    await sendWelcomeEmail(name || '', email);

    res.json({ success: true });
  } catch (error) {
    console.error('[Email Controller] Welcome email failed:', error);
    res.status(500).json({ message: 'Failed to send welcome email' });
  }
};

export const sendEyeTestCertificate = async (req: Request, res: Response) => {
  try {
    const { name, email, age, gender, certId, leftEye, rightEye, overallConfidence } = req.body;

    if (!email || !certId || !leftEye || !rightEye) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    await sendEyeTestCertificateEmail({
      name: name || 'Patient',
      email,
      age: age || '',
      gender: gender || 'Not specified',
      certId,
      leftEye,
      rightEye,
      overallConfidence: overallConfidence || 0,
    });

  } catch (error) {
    console.error('[Email Controller] Eye test email failed:', error);
    res.status(500).json({ message: 'Failed to send eye test email' });
  }
};

export const sendTestEmail = async (req: Request, res: Response) => {
  try {
    const { type, email, name } = req.body;

    if (!email) return res.status(400).json({ message: 'Email is required' });

    const dummyCoupon = {
      code: 'TEST-COUPON-123',
      discountValue: '15%',
      expiryDate: new Date(Date.now() + 86400000 * 7).toLocaleDateString('en-IN')
    };

    if (type === 'anniversary') {
      await import('../services/emailService.js').then(m => m.sendAnniversaryEmail({ name: name || 'Test User', email }, dummyCoupon));
    } else {
      await import('../services/emailService.js').then(m => m.sendBirthdayEmail({ name: name || 'Test User', email }, dummyCoupon));
    }

    res.json({ success: true, message: `Test ${type || 'birthday'} email sent to ${email}` });
  } catch (error) {
    console.error('[Email Controller] Test email failed:', error);
    res.status(500).json({ message: 'Failed to send test email', error });
  }
};
