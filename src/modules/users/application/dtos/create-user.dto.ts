import { UserRole } from '../../../../shared/infrastructure/auth/enums/user-role.enum';

export interface CreateUserDto {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
  roleId?: string;
}
