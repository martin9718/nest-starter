import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FindAndCountOptions, Op, Order, WhereOptions } from 'sequelize';
import { Paginated } from '../../../../shared/pagination/paginated';
import { FindAllRolesParams } from '../../domain/types/find-all-roles-params';
import { Role } from '../../domain/role.entity';
import { RoleRepository } from '../../domain/role.repository';
import { RoleModel } from './models/role.model';

@Injectable()
export class SequelizeRoleRepository extends RoleRepository {
  constructor(
    @InjectModel(RoleModel) private readonly roleModel: typeof RoleModel,
  ) {
    super();
  }

  async create(role: Role): Promise<Role> {
    const model = await this.roleModel.create({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
    });
    return this.toDomain(model);
  }

  async update(role: Role): Promise<void> {
    await this.roleModel.update(
      {
        name: role.name,
        description: role.description,
        permissions: role.permissions,
      },
      { where: { id: role.id } },
    );
  }

  async findById(id: string): Promise<Role | null> {
    const model = await this.roleModel.findByPk(id);
    return model ? this.toDomain(model) : null;
  }

  async findByName(name: string): Promise<Role | null> {
    const model = await this.roleModel.findOne({ where: { name } });
    return model ? this.toDomain(model) : null;
  }

  async findAll({
    page,
    limit,
    paginate,
    sortBy,
    sortOrder,
    search,
  }: FindAllRolesParams): Promise<Paginated<Role>> {
    const where: WhereOptions = search
      ? { name: { [Op.iLike]: `%${search}%` } }
      : {};

    const order: Order = [[sortBy ?? 'createdAt', sortOrder ?? 'DESC']];

    const options: FindAndCountOptions = { where, order };
    if (paginate !== false) {
      options.offset = (page - 1) * limit;
      options.limit = limit;
    }

    const { rows, count } = await this.roleModel.findAndCountAll(options);
    return {
      data: rows.map((model) => this.toDomain(model)),
      total: count,
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.roleModel.destroy({ where: { id } });
  }

  private toDomain(model: RoleModel): Role {
    return Role.fromPersistence({
      id: model.id,
      name: model.name,
      description: model.description,
      permissions: model.permissions,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  }
}
