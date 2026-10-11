import nodemailer from 'nodemailer';

export const sendDeliveryEmail = async (userEmail: string, userName: string, productName: string, digitalContent: string) => {
  // In production, use your actual SMTP credentials (e.g., SendGrid, Gmail App Password)
  // For development, you can use ethereal.email or simply log the content
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    auth: {
      user: process.env.EMAIL_USER || 'test@ethereal.email',
      pass: process.env.EMAIL_PASS || 'password',
    },
  });

  const mailOptions = {
    from: '"Dropshipping Platform" <noreply@dropshipping.com>',
    to: userEmail,
    subject: `Your Digital Delivery: ${productName}`,
    text: `Hello ${userName},\n\nThank you for your purchase of ${productName}!\n\nHere is your digital content/link:\n\n${digitalContent}\n\nEnjoy!`,
    html: `<h3>Hello ${userName},</h3>
           <p>Thank you for your purchase of <strong>${productName}</strong>!</p>
           <p>Here is your digital content/link:</p>
           <p><strong>${digitalContent}</strong></p>
           <p>Enjoy!</p>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
