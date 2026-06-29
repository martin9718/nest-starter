import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { storageConfig } from '../../config/storage.config';
import { FileStorage } from '../../application/storage/file-storage';
import { LocalFileStorage } from './local-file-storage';
import { S3FileStorage } from './s3-file-storage';

@Module({
  imports: [ConfigModule.forFeature(storageConfig)],
  providers: [
    {
      provide: FileStorage,
      useFactory: (config: ConfigType<typeof storageConfig>): FileStorage => {
        if (config.provider === 's3') {
          return new S3FileStorage({
            region: config.s3.region,
            bucket: config.s3.bucket!,
            accessKeyId: config.s3.accessKeyId!,
            secretAccessKey: config.s3.secretAccessKey!,
          });
        }

        return new LocalFileStorage(config.local);
      },
      inject: [storageConfig.KEY],
    },
  ],
  exports: [FileStorage],
})
export class StorageModule {}
