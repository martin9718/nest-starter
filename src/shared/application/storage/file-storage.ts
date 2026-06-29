export interface UploadOptions {
  folder?: string;
  contentType?: string;
  fileName?: string;
}

export interface StoredFile {
  key: string;
  url: string;
}

export abstract class FileStorage {
  abstract upload(buffer: Buffer, options?: UploadOptions): Promise<StoredFile>;
  abstract delete(key: string): Promise<void>;
  abstract getPublicUrl(key: string): string;
  abstract keyFromUrl(url: string): string;
}
