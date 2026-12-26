import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthenticationModule } from '@nestjs/authentication';
import databaseConfig from './config/database.config.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.${process.env.NODE_ENV}.env`,
      load: [databaseConfig],
    }),
    SequelizeModule.forRootAsync(databaseConfig.asProvider()),
    AuthenticationModule.forRoot({
        accessToken: {
          key: process.env.PRIVATE_KEY!,
          ttl: '24h',
        },
        refreshToken: false,
    }),
    UsersModule,
    RolesModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
