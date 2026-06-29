import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../../shared/application/security/password-hasher';
import { UserInactiveError } from '../../users/domain/errors/user-inactive.error';
import { UserRepository } from '../../users/domain/user.repository';
import { InvalidCredentialsError } from '../domain/errors/invalid-credentials.error';
import { AuthSessionService } from './auth-session.service';
import { AuthSession } from './dtos/auth-session.dto';
import { LoginDto } from './dtos/login.dto';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly authSession: AuthSessionService,
  ) {}

  async execute(dto: LoginDto): Promise<AuthSession> {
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

    if (!user.isActive) {
      throw new UserInactiveError();
    }

    return this.authSession.issueFor(user);
  }
}
