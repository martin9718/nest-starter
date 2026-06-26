import { Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { appConfig } from './shared/config/app.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const { port, url } = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

  await app.listen(port);

  Logger.log(`🚀 Application is running on: ${url}`, 'Bootstrap');
}
void bootstrap();
