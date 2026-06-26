import { Paginated } from '../../../shared/pagination/paginated';
import { FindAllUsersParams } from './types/find-all-users-params';
import { User } from './user.entity';

export abstract class UserRepository {
  abstract create(user: User): Promise<User>;
  abstract update(user: User): Promise<void>;
  abstract findById(id: string): Promise<User | null>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findAll(params: FindAllUsersParams): Promise<Paginated<User>>;
  abstract delete(id: string): Promise<void>;
}
