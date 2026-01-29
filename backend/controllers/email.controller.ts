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

    // Generate valid random coupon
    const randomSuffix = Math.random().toString(36).substr(2, 6).toUpperCase();
    const code = `TEST-${type === 'anniversary' ? 'ANNIV' : 'BDAY'}-${randomSuffix}`;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7); // 7 Days validity

    const discountValue = type === 'anniversary' ? 10 : 15;

    // Save to Database
    const { createCouponInDB, getUserByEmail } = await import('../services/db.js');
    const user = await getUserByEmail(email);

    await createCouponInDB({
      code,
      type: 'percentage',
      value: discountValue,
      minOrderValue: 0,
      usageCount: 0,
      maxUsage: 1,
      isActive: true,
      createdAt: new Date().toISOString(),
      expiresAt: expiryDate.toISOString(),
      userId: user ? user.id : undefined // Link to user if found, in-memory global fallback
    });

    const couponDetails = {
      code,
      discountValue: `${discountValue}%`,
      expiryDate: expiryDate.toLocaleDateString('en-IN')
    };

    if (type === 'anniversary') {
      await import('../services/emailService.js').then(m => m.sendAnniversaryEmail({ name: name || 'Test User', email }, couponDetails));
    } else {
      await import('../services/emailService.js').then(m => m.sendBirthdayEmail({ name: name || 'Test User', email }, couponDetails));
    }

    res.json({ success: true, message: `Test ${type || 'birthday'} email sent to ${email} with valid coupon ${code}` });
  } catch (error) {
    console.error('[Email Controller] Test email failed:', error);
    res.status(500).json({ message: 'Failed to send test email', error });
  }
};
