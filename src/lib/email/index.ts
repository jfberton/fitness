import { BrevoEmailProvider } from './providers/brevo';
import { ConsoleEmailProvider } from './providers/console';
import { ResendEmailProvider } from './providers/resend';
import type { EmailService } from './types';

export type { EmailMessage, EmailSendResult, EmailService } from './types';

export function getEmailService(): EmailService {
  const provider = (process.env.EMAIL_PROVIDER ?? 'console').toLowerCase();
  const apiKey = process.env.EMAIL_API_KEY ?? '';
  const fromAddress = process.env.EMAIL_FROM_ADDRESS ?? 'no-reply@example.com';

  switch (provider) {
    case 'resend':
      return new ResendEmailProvider(apiKey, fromAddress);
    case 'brevo':
      return new BrevoEmailProvider(apiKey, fromAddress);
    case 'console':
    default:
      return new ConsoleEmailProvider();
  }
}
