import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../../shared/application/security/password-hasher';
import { UserRole } from '../../../shared/infrastructure/auth/enums/user-role.enum';
import { EmailAlreadyExistsError } from '../domain/errors/email-already-exists.error';
import { User, UserResponse } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';
import { CreateUserDto } from './dtos/create-user.dto';

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(dto: CreateUserDto): Promise<UserResponse> {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new EmailAlreadyExistsError(dto.email);
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const user = User.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role ?? UserRole.USER,
    });

    const created = await this.users.create(user);
    return created.toResponse();
  }
}
