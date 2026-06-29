import type { ReactElement } from 'react';
import { EmailTemplates } from '../../application/mail/email-templates';
import { WelcomeEmail } from './templates/welcome';

interface TemplateEntry<K extends keyof EmailTemplates> {
  subject: (props: EmailTemplates[K]) => string;
  render: (props: EmailTemplates[K]) => ReactElement;
}

type TemplateRegistry = {
  [K in keyof EmailTemplates]: TemplateEntry<K>;
};

export const TEMPLATE_REGISTRY: TemplateRegistry = {
  welcome: {
    subject: () => 'Welcome to Nest Starter',
    render: (props) => <WelcomeEmail {...props} />,
  },
};
