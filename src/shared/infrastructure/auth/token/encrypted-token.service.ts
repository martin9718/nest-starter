import { createHash } from 'node:crypto';
import { ConfigType } from '@nestjs/config';
import { EncryptJWT, jwtDecrypt } from 'jose';
import { authConfig } from '../../../config/auth.config';
import { UserRole } from '../enums/user-role.enum';
import { JwtPayload } from '../types/jwt-payload';
import { TokenService } from './token.service';

export class EncryptedTokenService extends TokenService {
  private readonly key: Uint8Array;

  constructor(private readonly config: ConfigType<typeof authConfig>) {
    super();

    if (!config.encryptionKey) {
      throw new Error('JWT_ENCRYPTION_KEY is required for encrypted tokens');
    }

    // dir + A256GCM needs a 256-bit key; derive it from the passphrase.
    this.key = createHash('sha256').update(config.encryptionKey).digest();
  }

  issue(payload: JwtPayload): Promise<string> {
    return new EncryptJWT({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions,
    })
      .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
      .setIssuedAt()
      .setExpirationTime(this.config.expiresIn)
      .encrypt(this.key);
  }

  async verify(token: string): Promise<JwtPayload> {
    const { payload } = await jwtDecrypt(token, this.key);

    return {
      sub: payload.sub as string,
      email: payload.email as string,
      role: payload.role as UserRole,
      permissions: payload.permissions as string[],
    };
  }
}
