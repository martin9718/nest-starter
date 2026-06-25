import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('app.port', { infer: true })!;
  const url = config.get('app.url', { infer: true })!;

  await app.listen(port);

  Logger.log(`🚀 Application is running on: ${url}`, 'Bootstrap');
}
void bootstrap();
