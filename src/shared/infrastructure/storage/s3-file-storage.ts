import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  StoredFile,
  UploadOptions,
} from '../../application/storage/file-storage';
import { BaseFileStorage } from './base-file-storage';

export interface S3FileStorageConfig {
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export class S3FileStorage extends BaseFileStorage {
  private readonly client: S3Client;

  constructor(private readonly config: S3FileStorageConfig) {
    super();
    this.client = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  async upload(buffer: Buffer, options?: UploadOptions): Promise<StoredFile> {
    const key = this.buildKey(options);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: buffer,
        ContentType: this.resolveContentType(options),
      }),
    );

    return { key, url: this.getPublicUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }),
    );
  }

  getPublicUrl(key: string): string {
    return `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}`;
  }

  keyFromUrl(url: string): string {
    const prefix = `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/`;
    return url.startsWith(prefix) ? url.slice(prefix.length) : url;
  }
}
