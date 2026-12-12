import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from 'src/user/user.service';
import { ConflictException } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  // async validateUser(username: string, pass: string): Promise<any> {
  //   const user = await this.userService.findByUsername(username);
  //   if (user && (await bcrypt.compare(pass, user.password))) {
  //     const { password: _, ...result } = user;
  //     return result;
  //   }
  //   throw new UnauthorizedException('Invalid credentials');
  // }

  // src/auth/auth.service.ts

  async validateUser(username: string, pass: string): Promise<any> {
    console.log(`[DEBUG] Attempting login for: ${username}`); // Log 1

    const user = await this.userService.findByUsername(username);

    if (!user) {
      console.log(`[DEBUG] User not found in DB`); // Log 2
      throw new UnauthorizedException('Invalid credentials (User not found)');
    }

    console.log(`[DEBUG] User found. ID: ${user.id}. Hash: ${user.password}`); // Log 3

    const isMatch = await bcrypt.compare(pass, user.password);

    if (isMatch) {
      console.log(`[DEBUG] Password Match!`); // Log 4
      const { password: _, ...result } = user;
      return result;
    } else {
      console.log(`[DEBUG] Password Mismatch. Input: ${pass}`); // Log 5
      throw new UnauthorizedException(
        'Invalid credentials (Password mismatch)',
      );
    }
  }

  login(user: { username: string; id: number }) {
    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(
    username: string,
    email: string,
    password: string,
  ): Promise<any> {
    // Check if username or email already exists
    const existingUser = await this.userService.findByUsername(username);
    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    const existingEmail = await this.userService.findByEmail(email);
    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.userService.create({
      username,
      email,
      password: hashed,
    });
    const { password: _, ...result } = user;
    return result;
  }
}
