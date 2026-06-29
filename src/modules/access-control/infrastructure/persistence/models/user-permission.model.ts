import { Column, DataType, Model, Table } from 'sequelize-typescript';
import {
  PERMISSION_EFFECTS,
  type PermissionEffect,
} from '../../../domain/types/permission-effect';

@Table({ tableName: 'user_permissions', underscored: true, timestamps: false })
export class UserPermissionModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  userId: string;

  @Column({ type: DataType.UUID, primaryKey: true })
  permissionId: string;

  @Column({ type: DataType.ENUM(...PERMISSION_EFFECTS), allowNull: false })
  effect: PermissionEffect;

  @Column({ type: DataType.STRING, allowNull: true })
  reason: string | null;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  grantedAt: Date;
}
