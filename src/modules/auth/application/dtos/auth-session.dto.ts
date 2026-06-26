import { UserResponse } from '../../../users/domain/user.entity';

export interface AuthSession {
  user: UserResponse;
  accessToken: string;
  refreshToken: string;
}
