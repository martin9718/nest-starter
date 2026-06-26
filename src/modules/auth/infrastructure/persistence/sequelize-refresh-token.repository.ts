import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { RefreshToken } from '../../domain/refresh-token.entity';
import { RefreshTokenRepository } from '../../domain/refresh-token.repository';
import { RefreshTokenModel } from './models/refresh-token.model';

@Injectable()
export class SequelizeRefreshTokenRepository extends RefreshTokenRepository {
  constructor(
    @InjectModel(RefreshTokenModel)
    private readonly refreshTokenModel: typeof RefreshTokenModel,
  ) {
    super();
  }

  async create(token: RefreshToken): Promise<void> {
    await this.refreshTokenModel.create({
      id: token.id,
      userId: token.userId,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
      revokedAt: token.revokedAt,
    });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const model = await this.refreshTokenModel.findOne({
      where: { tokenHash },
    });
    return model ? this.toDomain(model) : null;
  }

  async update(token: RefreshToken): Promise<void> {
    await this.refreshTokenModel.update(
      { revokedAt: token.revokedAt },
      { where: { id: token.id } },
    );
  }

  private toDomain(model: RefreshTokenModel): RefreshToken {
    return RefreshToken.fromPersistence({
      id: model.id,
      userId: model.userId,
      tokenHash: model.tokenHash,
      expiresAt: model.expiresAt,
      revokedAt: model.revokedAt,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  }
}
