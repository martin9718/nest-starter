import { Injectable, Logger } from '@nestjs/common';
import { Mailer } from '../../../shared/application/mail/mailer';
import { PasswordHasher } from '../../../shared/application/security/password-hasher';
import { UserRole } from '../../../shared/infrastructure/auth/enums/user-role.enum';
import { RoleNotFoundError } from '../../roles/domain/errors/role-not-found.error';
import { RoleRepository } from '../../roles/domain/role.repository';
import { EmailAlreadyExistsError } from '../domain/errors/email-already-exists.error';
import { User, UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';
import { CreateUserDto } from './dtos/create-user.dto';

@Injectable()
export class CreateUserUseCase {
  private readonly logger = new Logger(CreateUserUseCase.name);

  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly mailer: Mailer,
  ) {}

  async execute(dto: CreateUserDto): Promise<UserResponse> {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new EmailAlreadyExistsError(dto.email);
    }

    if (dto.roleId && !(await this.roles.findById(dto.roleId))) {
      throw new RoleNotFoundError(dto.roleId);
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const user = User.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role ?? UserRole.USER,
      roleId: dto.roleId,
    });

    const created = await this.users.create(user);

    try {
      await this.mailer.send({
        to: created.email,
        template: 'welcome',
        props: { name: created.name },
      });
    } catch (error) {
      this.logger.warn(
        `Failed to send welcome email to ${created.email}`,
        error instanceof Error ? error.stack : error,
      );
    }

    return created.toResponse();
  }
}
