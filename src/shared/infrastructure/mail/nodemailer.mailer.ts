import { render } from '@react-email/render';
import { createTransport, Transporter } from 'nodemailer';
import { EmailTemplates } from '../../application/mail/email-templates';
import { Mailer, SendEmailInput } from '../../application/mail/mailer';
import { TEMPLATE_REGISTRY } from './template-registry';

export interface NodemailerMailerConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  password?: string;
  from: string;
}

export class NodemailerMailer extends Mailer {
  private readonly transport: Transporter;

  constructor(private readonly config: NodemailerMailerConfig) {
    super();
    this.transport = createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.user
        ? { user: config.user, pass: config.password }
        : undefined,
    });
  }

  async send<K extends keyof EmailTemplates>({
    to,
    template,
    props,
  }: SendEmailInput<K>): Promise<void> {
    const entry = TEMPLATE_REGISTRY[template];
    const html = await render(entry.render(props));

    await this.transport.sendMail({
      from: this.config.from,
      to,
      subject: entry.subject(props),
      html,
    });
  }
}
