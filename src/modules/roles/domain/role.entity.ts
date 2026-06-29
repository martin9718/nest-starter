import { randomUUID } from 'node:crypto';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';

interface RoleProps {
  id: string;
  name: string;
  displayName: string | null;
  description: string | null;
  permissions: PermissionCode[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleResponse {
  id: string;
  name: string;
  displayName: string | null;
  description: string | null;
  permissions: PermissionCode[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Role {
  private constructor(private readonly props: RoleProps) {}

  static create(input: {
    name: string;
    displayName?: string;
    description?: string;
    permissions: PermissionCode[];
  }): Role {
    const now = new Date();
    return new Role({
      id: randomUUID(),
      name: input.name,
      displayName: input.displayName ?? null,
      description: input.description ?? null,
      permissions: input.permissions,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: RoleProps): Role {
    return new Role(props);
  }

  update(changes: {
    name?: string;
    displayName?: string;
    description?: string;
    permissions?: PermissionCode[];
    isActive?: boolean;
  }): Role {
    return new Role({
      ...this.props,
      name: changes.name ?? this.props.name,
      displayName: changes.displayName ?? this.props.displayName,
      description: changes.description ?? this.props.description,
      permissions: changes.permissions ?? this.props.permissions,
      isActive: changes.isActive ?? this.props.isActive,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get displayName(): string | null {
    return this.props.displayName;
  }

  get description(): string | null {
    return this.props.description;
  }

  get permissions(): PermissionCode[] {
    return this.props.permissions;
  }

  get isActive(): boolean {
    return this.props.isActive;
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
      displayName: this.props.displayName,
      description: this.props.description,
      permissions: this.props.permissions,
      isActive: this.props.isActive,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
