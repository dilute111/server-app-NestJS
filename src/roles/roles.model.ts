import { BelongsToMany, Column, DataType, Model, Table } from 'sequelize-typescript';
import { User } from '../users/users.model.js';
import { UserRole } from './user-role.model.js';
import { ApiProperty } from '@nestjs/swagger';

interface RoleCreationAttributes {
  value: string;
  description?: string;
}

@Table({ tableName: 'roles' })
export class Role extends Model<Role, RoleCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ApiProperty({example: 'ADMIN', description: ' Уникальное значение роли пользователя'})
  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  value: string;

  @ApiProperty({example: 'Администратор', description: ' Описание роли'})
  @Column({ type: DataType.STRING, allowNull: true })
  description: string | null;

  @BelongsToMany(() => User, () => UserRole)
  users: User[];
}
