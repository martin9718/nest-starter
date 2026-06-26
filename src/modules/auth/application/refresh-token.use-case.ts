import { Injectable } from '@nestjs/common';
import { RefreshTokenHasher } from '../../../shared/application/security/refresh-token-hasher';
import { UserRepository } from '../../users/domain/user.repository';
import { InvalidRefreshTokenError } from '../domain/errors/invalid-refresh-token.error';
import { RefreshTokenRepository } from '../domain/refresh-token.repository';
import { AuthSessionService } from './auth-session.service';
import { AuthSession } from './dtos/auth-session.dto';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenHasher: RefreshTokenHasher,
    private readonly users: UserRepository,
    private readonly authSession: AuthSessionService,
  ) {}

  async execute(refreshToken: string): Promise<AuthSession> {
    const tokenHash = this.refreshTokenHasher.hash(refreshToken);
    const stored = await this.refreshTokens.findByTokenHash(tokenHash);
    if (!stored || !stored.isActive()) {
      throw new InvalidRefreshTokenError();
    }

    await this.refreshTokens.update(stored.revoke());

    const user = await this.users.findById(stored.userId);
    if (!user) {
      throw new InvalidRefreshTokenError();
    }

    return this.authSession.issueFor(user);
  }
}
