import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { AuthService } from './auth.service.js';

@ApiTags('Авторизация')
@Public()
@Controller('auth')
export class AuthController {

  constructor(private AuthService: AuthService) {

  }

  @Post('/login')
  login(@Body() userDto: CreateUserDto) {
    return this.AuthService.login(userDto)
  }

  @Post('/registration')
  registration(@Body() userDto: CreateUserDto) {
    return this.AuthService.registration(userDto)
  }
}
