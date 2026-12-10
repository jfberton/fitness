import type { EmailMessage, EmailSendResult, EmailService } from '../types';

export class ResendEmailProvider implements EmailService {
  constructor(
    private readonly apiKey: string,
    private readonly fromAddress: string
  ) {}

  async send(message: EmailMessage): Promise<EmailSendResult> {
    if (!this.apiKey) {
      throw new Error('EMAIL_API_KEY is required for ResendEmailProvider.');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.fromAddress,
        to: Array.isArray(message.to) ? message.to : [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ResendEmailProvider error (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as { id?: string };
    return {
      id: data.id ?? `resend-${Date.now()}`,
      provider: 'resend',
      accepted: true,
    };
  }
}
