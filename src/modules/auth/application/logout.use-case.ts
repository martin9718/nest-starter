import { Injectable } from '@nestjs/common';
import { RefreshTokenHasher } from '../../../shared/application/security/refresh-token-hasher';
import { RefreshTokenRepository } from '../domain/refresh-token.repository';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenHasher: RefreshTokenHasher,
  ) {}

  async execute(refreshToken: string): Promise<void> {
    const tokenHash = this.refreshTokenHasher.hash(refreshToken);
    const stored = await this.refreshTokens.findByTokenHash(tokenHash);
    if (stored && stored.isActive()) {
      await this.refreshTokens.update(stored.revoke());
    }
  }
}
