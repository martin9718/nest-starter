import {
  Column,
  CreatedAt,
  DataType,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import type { PermissionCode } from '../../../../../shared/infrastructure/auth/permissions/permissions.constants';

@Table({ tableName: 'permissions', underscored: true })
export class PermissionModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  code: PermissionCode;

  @Column({ type: DataType.STRING, allowNull: true })
  displayName: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  description: string | null;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
