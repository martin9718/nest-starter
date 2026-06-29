import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FindAndCountOptions, Op, Order, WhereOptions } from 'sequelize';
import { Paginated } from '../../../../shared/pagination/paginated';
import { FindAllUsersParams } from '../../domain/types/find-all-users-params';
import { User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { UserModel } from './models/user.model';

@Injectable()
export class SequelizeUserRepository extends UserRepository {
  constructor(
    @InjectModel(UserModel) private readonly userModel: typeof UserModel,
  ) {
    super();
  }

  async create(user: User): Promise<User> {
    const model = await this.userModel.create({
      id: user.id,
      email: user.email,
      name: user.name,
      passwordHash: user.passwordHash,
      role: user.role,
      roleId: user.roleId,
    });
    return this.toDomain(model);
  }

  async update(user: User): Promise<void> {
    await this.userModel.update(
      {
        email: user.email,
        name: user.name,
        passwordHash: user.passwordHash,
        role: user.role,
        roleId: user.roleId,
        avatarUrl: user.avatarUrl,
      },
      { where: { id: user.id } },
    );
  }

  async findById(id: string): Promise<User | null> {
    const model = await this.userModel.findByPk(id);
    return model ? this.toDomain(model) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const model = await this.userModel.findOne({ where: { email } });
    return model ? this.toDomain(model) : null;
  }

  async findAll({
    page,
    limit,
    paginate,
    sortBy,
    sortOrder,
    search,
  }: FindAllUsersParams): Promise<Paginated<User>> {
    const where: WhereOptions = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : {};

    const order: Order = [[sortBy ?? 'createdAt', sortOrder ?? 'DESC']];

    const options: FindAndCountOptions = { where, order };
    if (paginate !== false) {
      options.offset = (page - 1) * limit;
      options.limit = limit;
    }

    const { rows, count } = await this.userModel.findAndCountAll(options);
    return {
      data: rows.map((model) => this.toDomain(model)),
      total: count,
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.userModel.destroy({ where: { id } });
  }

  private toDomain(model: UserModel): User {
    return User.fromPersistence({
      id: model.id,
      email: model.email,
      name: model.name,
      passwordHash: model.passwordHash,
      role: model.role,
      roleId: model.roleId,
      avatarUrl: model.avatarUrl,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  }
}
