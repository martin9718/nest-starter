import { randomUUID } from 'node:crypto';
import { UserRole } from '../../../shared/infrastructure/auth/enums/user-role.enum';

interface UserProps {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(input: {
    email: string;
    name: string;
    passwordHash: string;
    role: UserRole;
  }): User {
    const now = new Date();
    return new User({
      id: randomUUID(),
      email: input.email,
      name: input.name,
      passwordHash: input.passwordHash,
      role: input.role,
      avatarUrl: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: UserProps): User {
    return new User(props);
  }

  update(changes: {
    name?: string;
    role?: UserRole;
    avatarUrl?: string | null;
    isActive?: boolean;
  }): User {
    return new User({
      ...this.props,
      name: changes.name ?? this.props.name,
      role: changes.role ?? this.props.role,
      avatarUrl:
        changes.avatarUrl === undefined
          ? this.props.avatarUrl
          : changes.avatarUrl,
      isActive: changes.isActive ?? this.props.isActive,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get name(): string {
    return this.props.name;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get avatarUrl(): string | null {
    return this.props.avatarUrl;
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

  toResponse(): UserResponse {
    return {
      id: this.props.id,
      email: this.props.email,
      name: this.props.name,
      role: this.props.role,
      avatarUrl: this.props.avatarUrl,
      isActive: this.props.isActive,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
