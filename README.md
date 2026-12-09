# Sheba Travels International (Next.js)
`npm install && npm run dev`
Drop your files in `public/images/`: logo.png, next-tawaf-logo.png, hero-kaaba.jpg, hero-flight.jpg.
Edit prices, WhatsApp number and video paths in `lib/data.js`. Footer details in `components/Footer.jsx`.

## Email Setup (Flight and Quote Requests)
1. Copy `.env.example` to `.env.local` (and add the same variables in your hosting dashboard for production).
2. Set `SMTP_USER` to your sender email address. For Gmail/Google Workspace, enable 2-Step Verification and generate an App Password for `SMTP_PASSWORD`—do not use your normal login password.
3. If using cPanel/custom domain SMTP instead of Gmail, update `SMTP_HOST`, `SMTP_PORT` (`465` with `SMTP_SECURE=true`, or `587` with `SMTP_SECURE=false`), `SMTP_USER`, and `SMTP_PASSWORD`.
4. Set `SMTP_RECIPIENT` to the inbox where flight and booking notifications should arrive, then restart `npm run dev`. The mailer accepts `SMTP_PASSWORD` (recommended) or the legacy `SMTP_PASS`. Set `SMTP_RECIPIENT` (or `ADMIN_EMAIL`) for admin notifications; customer confirmation is sent when the customer provides an email address. Set `SMTP_SECURE=true` for port 465 and `SMTP_SECURE=false` for port 587. `MAIL_FROM` is optional and defaults to `SMTP_USER`.
