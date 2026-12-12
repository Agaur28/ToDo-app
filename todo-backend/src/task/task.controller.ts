import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { TodolistsService } from 'src/todolists/todolists.service';

@Controller('task')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly todolistsService: TodolistsService,
  ) {}

  @Post()
  async create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
    const userId = req.user.userId;
    const hasAccess = await this.todolistsService.userHasAccessToList(
      createTaskDto.listId,
      userId,
    );
    if (!hasAccess) throw new ForbiddenException('Access denied to this list');

    return this.taskService.create({ ...createTaskDto, userId }); // ✅ pass userId
  }

  @Get()
  findAll() {
    return this.taskService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    return this.taskService.findOneWithAccessCheck(+id, req.user.userId);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req,
  ) {
    const userId = req.user.userId;
    await this.taskService.findOneWithAccessCheck(+id, userId);

    return this.taskService.update(+id, { ...updateTaskDto, userId }); // ✅ pass userId
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userId = req.user.userId;
    await this.taskService.findOneWithAccessCheck(+id, userId);

    return this.taskService.remove(+id, userId); // ✅ pass userId
  }

  // Protected route example
  @Get('protected')
  getProtected(@Request() req: { user: any }): any {
    return req.user;
  }
}
