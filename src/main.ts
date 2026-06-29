import { Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { appConfig } from './shared/config/app.config';
import { storageConfig } from './shared/config/storage.config';
import { setupSwagger } from './shared/infrastructure/http/swagger/swagger.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const { port, url } = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);
  const storage = app.get<ConfigType<typeof storageConfig>>(storageConfig.KEY);

  if (storage.provider === 'local') {
    app.useStaticAssets(storage.local.path, { prefix: '/storage/' });
  }

  setupSwagger(app);

  await app.listen(port);

  Logger.log(`🚀 Application is running on: ${url}`, 'Bootstrap');
  Logger.log(`📚 Swagger docs at: ${url}/docs`, 'Bootstrap');
}
void bootstrap();
