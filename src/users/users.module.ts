import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './users.model.js';
import { UserRole } from '../roles/user-role.model.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [SequelizeModule.forFeature([User, UserRole])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
