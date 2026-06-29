import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'role_permissions', underscored: true, timestamps: false })
export class RolePermissionModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  roleId: string;

  @Column({ type: DataType.UUID, primaryKey: true })
  permissionId: string;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  grantedAt: Date;
}
