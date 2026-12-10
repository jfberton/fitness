import type { EmailMessage, EmailSendResult, EmailService } from '../types';

export class BrevoEmailProvider implements EmailService {
  constructor(
    private readonly apiKey: string,
    private readonly fromAddress: string
  ) {}

  async send(message: EmailMessage): Promise<EmailSendResult> {
    if (!this.apiKey) {
      throw new Error('EMAIL_API_KEY is required for BrevoEmailProvider.');
    }

    const recipients = (Array.isArray(message.to) ? message.to : [message.to]).map(
      (email) => ({ email })
    );

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: this.fromAddress },
        to: recipients,
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
        replyTo: message.replyTo ? { email: message.replyTo } : undefined,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`BrevoEmailProvider error (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as { messageId?: string };
    return {
      id: data.messageId ?? `brevo-${Date.now()}`,
      provider: 'brevo',
      accepted: true,
    };
  }
}
