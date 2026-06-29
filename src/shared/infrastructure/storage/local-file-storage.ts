import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  StoredFile,
  UploadOptions,
} from '../../application/storage/file-storage';
import { BaseFileStorage } from './base-file-storage';

export interface LocalFileStorageConfig {
  path: string;
  url: string;
}

export class LocalFileStorage extends BaseFileStorage {
  constructor(private readonly config: LocalFileStorageConfig) {
    super();
  }

  async upload(buffer: Buffer, options?: UploadOptions): Promise<StoredFile> {
    const key = this.buildKey(options);
    const destination = join(this.config.path, key);

    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, buffer);

    return { key, url: this.getPublicUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await unlink(join(this.config.path, key)).catch(() => undefined);
  }

  getPublicUrl(key: string): string {
    return `${this.config.url}/${key}`;
  }

  keyFromUrl(url: string): string {
    const prefix = `${this.config.url}/`;
    return url.startsWith(prefix) ? url.slice(prefix.length) : url;
  }
}
