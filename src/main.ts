import { Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { appConfig } from './shared/config/app.config';
import { setupSwagger } from './shared/infrastructure/http/swagger/swagger.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const { port, url } = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

  setupSwagger(app);

  await app.listen(port);

  Logger.log(`🚀 Application is running on: ${url}`, 'Bootstrap');
  Logger.log(`📚 Swagger docs at: ${url}/docs`, 'Bootstrap');
}
void bootstrap();
