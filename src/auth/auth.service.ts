import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UsersService } from '../users/users.service.js';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { User } from '../users/users.model.js';

@Injectable()
export class AuthService {

  constructor(private userService: UsersService,
              private tokenService: TokenService,
              private passwordHasher: PasswordHasher) {
  }

  async login(userDto: CreateUserDto) {

  }

  async registration(userDto: CreateUserDto) {
    const candidate = await this.userService.getUserByEmail(userDto.email)
    if (candidate) {
      throw new HttpException('Пользователь с таким email уже зарегистрирован', HttpStatus.BAD_REQUEST)
    }
    const hashPassword = await this.passwordHasher.hash(userDto.password)
    const user = await this.userService.createUser({...userDto, password: hashPassword})
    return this.generateToken(user)
  }

  async generateToken(user: User) {
    const { accessToken } = await this.tokenService.issue(String(user.id), {
      method: 'password',
    })
    return {token: accessToken}
  }
}
