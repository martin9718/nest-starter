import { randomUUID } from 'node:crypto';
import type { PermissionCode } from '../../../shared/infrastructure/auth/permissions/permissions.constants';

interface PermissionProps {
  id: string;
  code: PermissionCode;
  displayName: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionResponse {
  id: string;
  code: PermissionCode;
  displayName: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Permission {
  private constructor(private readonly props: PermissionProps) {}

  static create(input: {
    code: PermissionCode;
    displayName?: string | null;
    description?: string | null;
  }): Permission {
    const now = new Date();
    return new Permission({
      id: randomUUID(),
      code: input.code,
      displayName: input.displayName ?? null,
      description: input.description ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: PermissionProps): Permission {
    return new Permission(props);
  }

  get id(): string {
    return this.props.id;
  }

  get code(): PermissionCode {
    return this.props.code;
  }

  get displayName(): string | null {
    return this.props.displayName;
  }

  get description(): string | null {
    return this.props.description;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  toResponse(): PermissionResponse {
    return {
      id: this.props.id,
      code: this.props.code,
      displayName: this.props.displayName,
      description: this.props.description,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
