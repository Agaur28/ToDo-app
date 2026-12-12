// import {
//   Controller,
//   Get,
//   Post,
//   Put,
//   Delete,
//   Body,
//   Param,
//   Request,
//   UseGuards,
//   ForbiddenException,
//   Query,
//   Patch,
//   ParseIntPipe,
//   Req,
// } from '@nestjs/common';
// import { TodolistsService } from './todolists.service';
// import { CreateTodolistDto } from './dto/create-todolist.dto';
// import { UpdateTodolistDto } from './dto/update-todolist.dto';
// import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
// import { UserService } from 'src/user/user.service';

// @Controller('todolists')
// export class TodolistsController {
//   constructor(
//     private readonly todoListService: TodolistsService,
//     private readonly usersService: UserService,
//   ) {}

//   @UseGuards(JwtAuthGuard)
//   @Post()
//   create(@Body() dto: CreateTodolistDto, @Request() req) {
//     const userId: number = req.user.userId; // ✅ req.user.id is a number from JWT
//     return this.todoListService.create({ ...dto, ownerId: userId });
//   }
//   @UseGuards(JwtAuthGuard)
//   @Get()
//   async findAll(@Req() req) {
//     const userId = req.user.userId; // comes from JWT
//     return this.todoListService.findAllForUser(userId);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Patch(':id') // PATCH is more REST-accurate for updates
//   async updateList(
//     @Param('id', ParseIntPipe) id: number,
//     @Body() dto: UpdateTodolistDto,
//     @Request() req,
//   ) {
//     const userId: number = req.user.userId;

//     const hasAccess = await this.todoListService.userHasAccessToList(
//       id,
//       userId,
//     );
//     if (!hasAccess) throw new ForbiddenException('Access denied');

//     return this.todoListService.update(id, { ...dto, userId });
//   }

//   // Protected route example
//   @UseGuards(JwtAuthGuard)
//   @Get('protected')
//   getProtected(@Request() req: { user: any }): any {
//     return req.user;
//   }
//   @UseGuards(JwtAuthGuard)
//   @Get(':id')
//   async getList(@Param('id', ParseIntPipe) id: number, @Request() req) {
//     const userId: number = req.user.userId;
//     const hasAccess = await this.todoListService.userHasAccessToList(
//       id,
//       userId,
//     );
//     if (!hasAccess) throw new ForbiddenException('Access denied');

//     return this.todoListService.findOne(id);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Delete(':id')
//   async remove(@Param('id') id: number, @Req() req) {
//     const userId = req.user.userId; // <-- grab from JWT payload
//     return this.todoListService.delete(id, userId);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Post(':id/share')
//   async shareList(
//     @Param('id', ParseIntPipe) id: number,
//     @Query('userId', ParseIntPipe) sharerId: number,
//     @Body('targetUserId', ParseIntPipe) targetUserId: number,
//   ) {
//     const hasAccess = await this.todoListService.userHasAccessToList(
//       id,
//       sharerId,
//     );
//     if (!hasAccess) throw new ForbiddenException('Access denied');

//     return this.todoListService.addUserToList(id, targetUserId);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Get(':id/collaborators')
//   getCollaborators(@Param('id', ParseIntPipe) id: number) {
//     return this.todoListService.getCollaborators(id);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Post(':id/invite')
//   inviteCollaborator(
//     @Param('id', ParseIntPipe) id: number,
//     @Body('email') email: string,
//     @Request() req,
//   ) {
//     const userId: number = req.user.userId;
//     return this.todoListService.inviteByEmail(id, email);
//   }

//   @UseGuards(JwtAuthGuard)
//   @Delete(':id/collaborators/:userId')
//   removeCollaborator(
//     @Param('id', ParseIntPipe) id: number,
//     @Param('userId', ParseIntPipe) userId: number,
//     @Request() req,
//   ) {
//     const ownerId: number = req.user.userId;
//     return this.todoListService.removeUserFromList(id, userId);
//   }
// }

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  ForbiddenException,
  Patch,
  ParseIntPipe,
} from '@nestjs/common';
import { TodolistsService } from './todolists.service';
import { CreateTodolistDto } from './dto/create-todolist.dto';
import { UpdateTodolistDto } from './dto/update-todolist.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { UserService } from 'src/user/user.service';

@Controller('todolists')
@UseGuards(JwtAuthGuard) // ✅ Apply Guard globally to the controller if all routes require it
export class TodolistsController {
  constructor(
    private readonly todoListService: TodolistsService,
    private readonly usersService: UserService,
  ) {}

  @Post()
  create(@Body() dto: CreateTodolistDto, @Request() req) {
    const userId: number = req.user.userId;
    return this.todoListService.create({ ...dto, ownerId: userId });
  }

  @Get()
  async findAll(@Request() req) {
    const userId = req.user.userId;
    return this.todoListService.findAllForUser(userId);
  }

  @Get('protected')
  getProtected(@Request() req: { user: any }): any {
    return req.user;
  }

  @Get(':id')
  async getList(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const userId: number = req.user.userId;
    const hasAccess = await this.todoListService.userHasAccessToList(
      id,
      userId,
    );

    if (!hasAccess) throw new ForbiddenException('Access denied');

    return this.todoListService.findOne(id);
  }

  @Patch(':id')
  async updateList(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTodolistDto,
    @Request() req,
  ) {
    const userId: number = req.user.userId;
    const hasAccess = await this.todoListService.userHasAccessToList(
      id,
      userId,
    );

    if (!hasAccess) throw new ForbiddenException('Access denied');

    return this.todoListService.update(id, { ...dto, userId });
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // ✅ Added ParseIntPipe
    const userId = req.user.userId;
    return this.todoListService.delete(id, userId);
  }

  // --- Collaboration Routes ---

  @Post(':id/share')
  async shareList(
    @Param('id', ParseIntPipe) id: number,
    // ❌ Removed @Query('userId')
    @Body('targetUserId', ParseIntPipe) targetUserId: number,
    @Request() req,
  ) {
    const sharerId = req.user.userId; // ✅ Source of truth from JWT

    // Check if the person REQUESTING the share has permission to do so
    const hasAccess = await this.todoListService.userHasAccessToList(
      id,
      sharerId,
    );
    if (!hasAccess) throw new ForbiddenException('Access denied');

    return this.todoListService.addUserToList(id, targetUserId);
  }

  @Get(':id/collaborators')
  async getCollaborators(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    // You should probably check access here too, otherwise anyone can see who is on a list
    const userId = req.user.userId;
    const hasAccess = await this.todoListService.userHasAccessToList(
      id,
      userId,
    );
    if (!hasAccess) throw new ForbiddenException('Access denied');

    return this.todoListService.getCollaborators(id);
  }

  @Post(':id/invite')
  inviteCollaborator(
    @Param('id', ParseIntPipe) id: number,
    @Body('email') email: string,
    @Request() req,
  ) {
    // Logic inside service should verify if req.user.userId is allowed to invite
    return this.todoListService.inviteByEmail(id, email);
  }

  @Delete(':id/collaborators/:userId')
  removeCollaborator(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) targetUserId: number,
    @Request() req,
  ) {
    const currentUserId: number = req.user.userId;
    // Ensure you pass currentUserId to service to verify they are the owner
    return this.todoListService.removeUserFromList(
      id,
      targetUserId,
      currentUserId,
    );
  }
}
