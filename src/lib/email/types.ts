export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface EmailSendResult {
  id: string;
  provider: 'console' | 'resend' | 'brevo';
  accepted: boolean;
}

export interface EmailService {
  send(message: EmailMessage): Promise<EmailSendResult>;
}
