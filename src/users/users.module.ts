import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './users.model.js';
import { UserRole } from '../roles/user-role.model.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { RolesModule } from '../roles/roles.module.js';

@Module({
  imports: [SequelizeModule.forFeature([User, UserRole]), RolesModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService]
})
export class UsersModule {}
