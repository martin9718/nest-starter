import { EmailTemplates } from './email-templates';

export interface SendEmailInput<K extends keyof EmailTemplates> {
  to: string;
  template: K;
  props: EmailTemplates[K];
}

export abstract class Mailer {
  abstract send<K extends keyof EmailTemplates>(
    input: SendEmailInput<K>,
  ): Promise<void>;
}
