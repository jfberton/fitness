import type { EmailMessage, EmailSendResult, EmailService } from '../types';

export class ConsoleEmailProvider implements EmailService {
  async send(message: EmailMessage): Promise<EmailSendResult> {
    const id = `console-${Date.now()}`;
    console.info('[EmailService:Console]', {
      id,
      to: message.to,
      subject: message.subject,
    });

    return {
      id,
      provider: 'console',
      accepted: true,
    };
  }
}
