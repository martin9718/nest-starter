import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../../shared/application/security/password-hasher';
import { UserRepository } from '../../users/domain/user.repository';
import { InvalidCredentialsError } from '../domain/errors/invalid-credentials.error';
import { AuthTokens } from './auth-tokens';
import { AuthTokensService } from './auth-tokens.service';
import { LoginDto } from './dtos/login.dto';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly authTokens: AuthTokensService,
  ) {}

  async execute(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.users.findByEmail(dto.email);
    if (!user) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.passwordHasher.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    return this.authTokens.issueFor(user);
  }
}
