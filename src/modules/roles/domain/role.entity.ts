import { randomUUID } from 'node:crypto';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';

interface RoleProps {
  id: string;
  name: string;
  description: string | null;
  permissions: PermissionCode[];
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleResponse {
  id: string;
  name: string;
  description: string | null;
  permissions: PermissionCode[];
  createdAt: Date;
  updatedAt: Date;
}

export class Role {
  private constructor(private readonly props: RoleProps) {}

  static create(input: {
    name: string;
    description?: string;
    permissions: PermissionCode[];
  }): Role {
    const now = new Date();
    return new Role({
      id: randomUUID(),
      name: input.name,
      description: input.description ?? null,
      permissions: input.permissions,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: RoleProps): Role {
    return new Role(props);
  }

  update(changes: {
    name?: string;
    description?: string;
    permissions?: PermissionCode[];
  }): Role {
    return new Role({
      ...this.props,
      name: changes.name ?? this.props.name,
      description: changes.description ?? this.props.description,
      permissions: changes.permissions ?? this.props.permissions,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string | null {
    return this.props.description;
  }

  get permissions(): PermissionCode[] {
    return this.props.permissions;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  toResponse(): RoleResponse {
    return {
      id: this.props.id,
      name: this.props.name,
      description: this.props.description,
      permissions: this.props.permissions,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
