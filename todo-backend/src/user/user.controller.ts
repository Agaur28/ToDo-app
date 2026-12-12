import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@Controller('user')
export class UserController {
  // Protected route example
  @UseGuards(JwtAuthGuard)
  @Get('protected')
  getProtected(@Request() req: { user: any }): any {
    return req.user;
  }
}
