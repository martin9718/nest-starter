import {
  Column,
  CreatedAt,
  DataType,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { UserRole } from '../../../../../shared/infrastructure/auth/enums/user-role.enum';

@Table({ tableName: 'users', underscored: true })
export class UserModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  passwordHash: string;

  @Column({ type: DataType.ENUM(...Object.values(UserRole)), allowNull: false })
  role: UserRole;

  @Column({ type: DataType.STRING, allowNull: true })
  avatarUrl: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  isActive: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
