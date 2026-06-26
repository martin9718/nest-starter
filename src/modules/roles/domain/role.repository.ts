import { Paginated } from '../../../shared/pagination/paginated';
import { FindAllRolesParams } from './types/find-all-roles-params';
import { Role } from './role.entity';

export abstract class RoleRepository {
  abstract create(role: Role): Promise<Role>;
  abstract update(role: Role): Promise<void>;
  abstract findById(id: string): Promise<Role | null>;
  abstract findByName(name: string): Promise<Role | null>;
  abstract findAll(params: FindAllRolesParams): Promise<Paginated<Role>>;
  abstract delete(id: string): Promise<void>;
}
