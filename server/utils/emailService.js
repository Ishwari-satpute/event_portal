const nodemailer = require('nodemailer');

const createTransporter = async () => {
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

exports.sendConfirmationEmail = async (user, event, registrationId) => {
  try {
    const transporter = await createTransporter();
    
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #6C63FF;">
          <h2 style="color: #6C63FF;">College Event Portal</h2>
        </div>
        <div style="padding: 20px 0;">
          <h3>Hello, ${user.name}!</h3>
          <p>🎉 You have successfully registered for the event: <strong>${event.title}</strong></p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${event.time}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Registration ID:</strong> #${registrationId}</p>
          </div>
          <p>Please keep this email for your records. A QR code will be provided at the venue if required.</p>
        </div>
        <div style="text-align: center; color: #888; font-size: 12px; margin-top: 20px;">
          <p>&copy; ${new Date().getFullYear()} College Event Registration System.</p>
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: '"College Events" <no-reply@college-events.com>',
      to: user.email,
      subject: `Registration Confirmed: ${event.title}`,
      html: htmlContent
    });

    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

exports.sendPasswordResetEmail = async (user, token) => {
  try {
    const transporter = await createTransporter();
    const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #6C63FF; text-align: center;">Password Reset Request</h2>
        <p>Hello ${user.name},</p>
        <p>You requested a password reset for your College Event Portal account.</p>
        <p>Please click the button below to reset your password. This link is valid for 1 hour.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background-color: #6C63FF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
        </div>
        <p style="color: #888; font-size: 12px; text-align: center;">If you did not request this, please ignore this email.</p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: '"College Events" <no-reply@college-events.com>',
      to: user.email,
      subject: 'Reset Your Password',
      html: htmlContent
    });

    console.log('Password Reset Email sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending reset email:', error);
  }
};
