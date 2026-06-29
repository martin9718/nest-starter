import { UserRole } from '../../../../shared/infrastructure/auth/enums/user-role.enum';

export interface UpdateUserDto {
  id: string;
  name?: string;
  role?: UserRole;
  isActive?: boolean;
}
