import { BelongsToMany, Column, DataType, Model, Table } from 'sequelize-typescript';
import { Role } from '../roles/roles.model.js';
import { UserRole } from '../roles/user-role.model.js';

interface UserCreationAttributes {
  email: string;
  password: string;
}

@Table({ tableName: 'users' })
export class User extends Model<User, UserCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  password: string

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  banned: boolean

  @Column({ type: DataType.STRING, allowNull: true })
  banReason: string | null

  @BelongsToMany(() => Role, () => UserRole)
  roles: Role[];
}
