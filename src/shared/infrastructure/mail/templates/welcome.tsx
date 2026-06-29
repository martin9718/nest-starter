import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components';
import { EmailTemplates } from '../../../application/mail/email-templates';

export function WelcomeEmail({ name }: EmailTemplates['welcome']) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to Nest Starter</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={heading}>Nest Starter</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>
            Your account is ready. Thanks for joining — we&apos;re glad to have
            you on board.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: '#f4f4f5',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

const container = {
  margin: '0 auto',
  padding: '32px',
  maxWidth: '480px',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
};

const heading = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#18181b',
};

const text = {
  fontSize: '15px',
  lineHeight: '24px',
  color: '#3f3f46',
};
