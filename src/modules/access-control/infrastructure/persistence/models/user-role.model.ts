import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'user_roles', underscored: true, timestamps: false })
export class UserRoleModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  userId: string;

  @Column({ type: DataType.UUID, primaryKey: true })
  roleId: string;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  grantedAt: Date;
}
