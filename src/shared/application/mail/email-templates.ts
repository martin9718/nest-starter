export interface EmailTemplates {
  welcome: { name: string };
}

export type EmailTemplate = keyof EmailTemplates;
