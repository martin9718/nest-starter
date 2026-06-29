import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { Mailer } from '../../application/mail/mailer';
import { mailConfig } from '../../config/mail.config';
import { NodemailerMailer } from './nodemailer.mailer';

@Module({
  imports: [ConfigModule.forFeature(mailConfig)],
  providers: [
    {
      provide: Mailer,
      useFactory: (config: ConfigType<typeof mailConfig>): Mailer =>
        new NodemailerMailer({
          host: config.host,
          port: config.port,
          secure: config.secure,
          user: config.user,
          password: config.password,
          from: config.from,
        }),
      inject: [mailConfig.KEY],
    },
  ],
  exports: [Mailer],
})
export class MailModule {}
