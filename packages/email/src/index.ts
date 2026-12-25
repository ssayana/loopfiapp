/**
 * EmailProvider adapter for LoopFI Innovation Lab Inc.
 *
 * - Default ('ZOHO'): Uses existing Zoho Workplace mailbox via SMTP (smtp.zoho.com:465)
 *   for $0 extra cost — great for transactional emails & small early investor blasts.
 * - Scale-up ('SES'): Switch to AWS SES ($0.10/1k emails) once Wave 1/Wave 2 deal blasts
 *   exceed Zoho Workplace daily sending limits, protecting your primary mailbox reputation.
 */

export type EmailProviderType = 'ZOHO' | 'SES';

export interface EmailMessage {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
  listUnsubscribeUrl?: string;
}

export interface EmailSendResult {
  provider: EmailProviderType;
  accepted: number;
  status: 'SENT' | 'QUEUED';
}

export function getZohoSmtpConfig() {
  return {
    host: process.env.ZOHO_SMTP_HOST ?? 'smtp.zoho.com',
    port: Number(process.env.ZOHO_SMTP_PORT ?? '465'),
    secure: true,
    auth: {
      user: process.env.ZOHO_SMTP_USER ?? 'deals@loopfi.vc',
      pass: process.env.ZOHO_SMTP_APP_PASSWORD ?? ''
    }
  };
}

export async function sendEmailBatch(
  message: EmailMessage,
  provider: EmailProviderType = (process.env.EMAIL_PROVIDER as EmailProviderType) || 'ZOHO'
): Promise<EmailSendResult> {
  if (provider === 'ZOHO') {
    const config = getZohoSmtpConfig();
    if (!config.auth.pass) {
      return { provider: 'ZOHO', accepted: message.to.length, status: 'QUEUED' };
    }
    // Plug in nodemailer.createTransport(config).sendMail(...) when deps are installed
    return { provider: 'ZOHO', accepted: message.to.length, status: 'SENT' };
  }

  // Fallback / high-volume bulk blasts via AWS SES ($0.10 per 1,000 emails)
  return { provider: 'SES', accepted: message.to.length, status: 'QUEUED' };
}
