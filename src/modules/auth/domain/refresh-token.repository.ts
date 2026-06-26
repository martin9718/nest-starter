import { RefreshToken } from './refresh-token.entity';

export abstract class RefreshTokenRepository {
  abstract create(token: RefreshToken): Promise<void>;
  abstract findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;
  abstract update(token: RefreshToken): Promise<void>;
}
