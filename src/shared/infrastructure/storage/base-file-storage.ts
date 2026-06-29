import { randomUUID } from 'node:crypto';
import {
  FileStorage,
  UploadOptions,
} from '../../application/storage/file-storage';

const DEFAULT_CONTENT_TYPE = 'application/octet-stream';

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

export abstract class BaseFileStorage extends FileStorage {
  protected resolveContentType(options?: UploadOptions): string {
    return options?.contentType ?? DEFAULT_CONTENT_TYPE;
  }

  protected buildKey(options?: UploadOptions): string {
    if (options?.fileName) {
      return options.folder
        ? `${options.folder}/${options.fileName}`
        : options.fileName;
    }

    const extension = EXTENSION_BY_MIME[options?.contentType ?? ''] ?? 'bin';
    const name = `${randomUUID()}.${extension}`;

    return options?.folder ? `${options.folder}/${name}` : name;
  }
}
