import { Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { User } from '../users/users.model.js';
import { Role } from './roles.model.js';

interface UserRoleCreationAttributes {
  userId: number;
  roleId: number;
}

@Table({
  tableName: 'user_roles',
  timestamps: false,
  indexes: [{ unique: true, fields: ['userId', 'roleId'] }],
})
export class UserRole extends Model<UserRole, UserRoleCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  userId: number;

  @ForeignKey(() => Role)
  @Column({ type: DataType.INTEGER, allowNull: false })
  roleId: number;
}
