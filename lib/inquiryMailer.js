import nodemailer from 'nodemailer';

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
      : port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port,
    secure,
    auth: { user, pass },
  });
}

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

export function generateReferenceCode(prefix = 'INQ') {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${stamp}-${rand}`;
}

export async function sendInquiryEmails({
  referenceCode,
  inquiryType,
  contact = {},
  summaryRows = [],
  lang = 'en',
}) {
  const adminEmails = String(
    process.env.ADMIN_EMAIL ||
      process.env.SMTP_RECIPIENT ||
      process.env.SMTP_USER ||
      ''
  )
    .split(/[;,]/)
    .map((address) => address.trim())
    .filter(Boolean);
  const customerEmail = String(contact.email || '').trim();
  const fromAddress =
    process.env.MAIL_FROM || process.env.SMTP_USER || '';
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    throw new Error(
      'SMTP credentials are missing. Configure SMTP_USER and SMTP_PASSWORD (or SMTP_PASS).'
    );
  }
  if (adminEmails.length === 0 && !customerEmail) {
    throw new Error(
      'No email recipient configured. Set SMTP_RECIPIENT or ADMIN_EMAIL, or provide a customer email.'
    );
  }

  const transporter = createTransporter();
  const rows = summaryRows
    .map(
      (row) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;color:#334155;">${escapeHtml(row.label)}</td>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join('');
  const name = escapeHtml(contact.name);
  const phone = escapeHtml(contact.phone);
  const email = escapeHtml(customerEmail || 'Not provided');
  const notes = escapeHtml(contact.notes);
  const safeType = escapeHtml(inquiryType);
  const safeReference = escapeHtml(referenceCode);
  const htmlTable = `<table style="width:100%;border-collapse:collapse;margin-top:14px;"><tbody>${rows}</tbody></table>`;
  let sentCount = 0;

  if (adminEmails.length > 0) {
    await transporter.sendMail({
      from: fromAddress,
      to: adminEmails,
      ...(customerEmail ? { replyTo: customerEmail } : {}),
      subject: `[${referenceCode}] New ${inquiryType} Inquiry — ${contact.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
          <h2 style="color:#0f172a;">New ${safeType} Request (${safeReference})</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Phone / WhatsApp:</strong> ${phone}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
          ${htmlTable}
        </div>`,
    });
    sentCount += 1;
  }

  if (customerEmail) {
    const isBn = lang === 'bn';
    await transporter.sendMail({
      from: fromAddress,
      to: customerEmail,
      subject: isBn
        ? `ধন্যবাদ! আপনার ${inquiryType} রিকোয়েস্ট গৃহীত হয়েছে (${referenceCode})`
        : `Thank You! Your ${inquiryType} Request Received (${referenceCode})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
          <h2 style="color:#1d5ce6;">${
            isBn ? `ধন্যবাদ, ${name}!` : `Thank You, ${name}!`
          }</h2>
          <p>${
            isBn
              ? `আপনার রিকোয়েস্ট রেফারেন্স <strong>${safeReference}</strong> সংরক্ষণ করা হয়েছে। আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।`
              : `We have saved your request under reference <strong>${safeReference}</strong>. Our team will contact you shortly.`
          }</p>
          ${htmlTable}
        </div>`,
    });
    sentCount += 1;
  }

  return sentCount > 0;
}
