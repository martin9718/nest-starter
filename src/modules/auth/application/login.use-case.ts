import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../../shared/application/security/password-hasher';
import { TokenService } from '../../../shared/infrastructure/auth/token/token.service';
import { RoleRepository } from '../../roles/domain/role.repository';
import { UserRepository } from '../../users/domain/user.repository';
import { InvalidCredentialsError } from '../domain/errors/invalid-credentials.error';
import { LoginDto } from './dtos/login.dto';

export interface LoginResult {
  accessToken: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(dto: LoginDto): Promise<LoginResult> {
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

    const permissions = user.roleId
      ? ((await this.roles.findById(user.roleId))?.permissions ?? [])
      : [];

    const accessToken = await this.tokenService.issue({
      sub: user.id,
      email: user.email,
      role: user.role,
      permissions,
    });

    return { accessToken };
  }
}
