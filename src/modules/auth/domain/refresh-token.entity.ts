import { randomUUID } from 'node:crypto';

interface RefreshTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RefreshToken {
  private constructor(private readonly props: RefreshTokenProps) {}

  static create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): RefreshToken {
    const now = new Date();
    return new RefreshToken({
      id: randomUUID(),
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: RefreshTokenProps): RefreshToken {
    return new RefreshToken(props);
  }

  revoke(): RefreshToken {
    if (this.props.revokedAt) {
      return this;
    }
    return new RefreshToken({
      ...this.props,
      revokedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  isActive(now: Date = new Date()): boolean {
    return !this.props.revokedAt && this.props.expiresAt > now;
  }

  get id(): string {
    return this.props.id;
  }

  get userId(): string {
    return this.props.userId;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get revokedAt(): Date | null {
    return this.props.revokedAt;
  }
}
