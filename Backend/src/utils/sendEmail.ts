import nodemailer from 'nodemailer';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const hasSmtpConfig = () =>
  Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: parseInt(process.env.EMAIL_PORT || '587', 10) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const fromAddress = () =>
  process.env.EMAIL_FROM || '"DropDash" <noreply@dropdash.in>';

export interface DeliveryEmailItem {
  title: string;
  quantity: number;
  digitalContent?: string;
}

export const sendOrderAcceptedEmail = async (
  userEmail: string,
  userName: string,
  orderId: string,
  items: DeliveryEmailItem[]
): Promise<{ sent: boolean; error?: string }> => {
  const safeName = escapeHtml(userName);
  const safeOrderId = escapeHtml(orderId);
  const listText = items.map((i) => `- ${i.title} (x${i.quantity})`).join('\n');
  const listHtml = items
    .map((i) => `<li>${escapeHtml(i.title)} &times; ${i.quantity}</li>`)
    .join('');

  if (!hasSmtpConfig()) {
    console.warn(
      `[Email skipped] SMTP not configured. Would send "Order Accepted" to ${userEmail} for order #${orderId}.`
    );
    return { sent: false, error: 'SMTP credentials (EMAIL_USER / EMAIL_PASS) are not set in Backend/.env' };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: fromAddress(),
      to: userEmail,
      subject: `Order Accepted (#${orderId.slice(-6).toUpperCase()}) — Preparing Digital Delivery`,
      text: `Hello ${userName},\n\nGood news! Your order #${orderId} has been accepted by our team.\n\nItems:\n${listText}\n\nWe will deliver your digital product(s) to this email address (${userEmail}) shortly.\n\nThank you,\nDropDash`,
      html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1c1b19;">
        <h2 style="margin-bottom:8px;">Order Accepted</h2>
        <p>Hello ${safeName},</p>
        <p>Your order <strong>#${safeOrderId.slice(-6).toUpperCase()}</strong> has been accepted by our team and is being prepared for digital delivery.</p>
        <ul>${listHtml}</ul>
        <p>Your digital product(s) will be sent directly to <strong>${escapeHtml(userEmail)}</strong>.</p>
        <p style="color:#666;font-size:13px;margin-top:24px;">Order Reference: ${safeOrderId}</p>
      </div>`,
    });
    console.log(`Order accepted email sent: ${info.messageId}`);
    return { sent: true };
  } catch (error: any) {
    console.error('Error sending order accepted email:', error);
    return { sent: false, error: error?.message || 'Failed to send email' };
  }
};

export const sendDeliveryEmail = async (
  userEmail: string,
  userName: string,
  orderId: string,
  items: DeliveryEmailItem[],
  deliveryNote?: string
): Promise<{ sent: boolean; error?: string }> => {
  const safeName = escapeHtml(userName);
  const safeOrderId = escapeHtml(orderId);
  const safeNote = deliveryNote ? escapeHtml(deliveryNote) : '';

  const textItems = items
    .map(
      (i) =>
        `• ${i.title} (x${i.quantity})\n  Access / Content: ${i.digitalContent || 'See delivery note below'}`
    )
    .join('\n\n');

  const htmlItems = items
    .map(
      (i) => `<div style="border:1px solid #e5e5e5;border-radius:8px;padding:12px 14px;margin-bottom:10px;background:#faf9f7;">
        <div style="font-weight:600;margin-bottom:4px;">${escapeHtml(i.title)} &times; ${i.quantity}</div>
        <div style="font-size:14px;word-break:break-word;">${escapeHtml(i.digitalContent || 'See delivery note below')}</div>
      </div>`
    )
    .join('');

  if (!hasSmtpConfig()) {
    console.warn(
      `[Email skipped] SMTP not configured. Would send "Digital Delivery" to ${userEmail} for order #${orderId}.`
    );
    return { sent: false, error: 'SMTP credentials (EMAIL_USER / EMAIL_PASS) are not set in Backend/.env' };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: fromAddress(),
      to: userEmail,
      subject: `Your Digital Delivery is Ready (#${orderId.slice(-6).toUpperCase()})`,
      text: `Hello ${userName},\n\nYour order #${orderId} has been delivered!\n\n${textItems}${
        deliveryNote ? `\n\nNote from Admin:\n${deliveryNote}` : ''
      }\n\nThank you for shopping with DropDash!`,
      html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1c1b19;">
        <h2 style="margin-bottom:8px;">Your Digital Delivery is Ready</h2>
        <p>Hello ${safeName},</p>
        <p>Your order <strong>#${safeOrderId.slice(-6).toUpperCase()}</strong> has been marked as delivered. Here are your items:</p>
        ${htmlItems}
        ${
          safeNote
            ? `<div style="border-left:3px solid #1c1b19;padding:8px 12px;background:#f4f3f0;margin-top:14px;"><strong>Note from Admin:</strong><br/>${safeNote}</div>`
            : ''
        }
        <p style="color:#666;font-size:13px;margin-top:24px;">Order Reference: ${safeOrderId}</p>
      </div>`,
    });
    console.log(`Delivery email sent: ${info.messageId}`);
    return { sent: true };
  } catch (error: any) {
    console.error('Error sending delivery email:', error);
    return { sent: false, error: error?.message || 'Failed to send email' };
  }
};
