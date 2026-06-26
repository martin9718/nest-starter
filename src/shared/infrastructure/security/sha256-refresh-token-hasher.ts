import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { RefreshTokenHasher } from '../../application/security/refresh-token-hasher';

@Injectable()
export class Sha256RefreshTokenHasher extends RefreshTokenHasher {
  generate(): { token: string; tokenHash: string } {
    const token = randomBytes(32).toString('base64url');
    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
