import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { RefreshTokenHasher } from '../../../shared/application/security/refresh-token-hasher';
import { authConfig } from '../../../shared/config/auth.config';
import { TokenService } from '../../../shared/infrastructure/auth/token/token.service';
import { AccessControlRepository } from '../../access-control/domain/access-control.repository';
import { User } from '../../users/domain/user.entity';
import { RefreshToken } from '../domain/refresh-token.entity';
import { RefreshTokenRepository } from '../domain/refresh-token.repository';
import { AuthSession } from './dtos/auth-session.dto';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class AuthSessionService {
  constructor(
    private readonly accessControl: AccessControlRepository,
    private readonly tokenService: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenHasher: RefreshTokenHasher,
    @Inject(authConfig.KEY)
    private readonly config: ConfigType<typeof authConfig>,
  ) {}

  async issueFor(user: User): Promise<AuthSession> {
    const permissions = await this.accessControl.resolveEffectivePermissions(
      user.id,
    );

    const accessToken = await this.tokenService.issue({
      sub: user.id,
      email: user.email,
      role: user.role,
      permissions,
    });

    const { token, tokenHash } = this.refreshTokenHasher.generate();
    const expiresAt = new Date(
      Date.now() + this.config.refreshExpiresInDays * DAY_IN_MS,
    );
    await this.refreshTokens.create(
      RefreshToken.create({ userId: user.id, tokenHash, expiresAt }),
    );

    return { user: user.toResponse(), accessToken, refreshToken: token };
  }
}
