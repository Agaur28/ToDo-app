import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ListUserService } from './list-user.service';
import { CreateListUserDto } from './dto/create-list-user.dto';
import { UpdateListUserDto } from './dto/update-list-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';

@Controller('list-access')
@UseGuards(JwtAuthGuard)
@Controller('list-user')
export class ListUserController {
  constructor(private readonly listUserService: ListUserService) {}

  @Post()
  create(@Body() createListUserDto: CreateListUserDto) {
    return this.listUserService.create(createListUserDto);
  }

  @Get()
  findAll() {
    return this.listUserService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.listUserService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateListUserDto: UpdateListUserDto,
  ) {
    return this.listUserService.update(+id, updateListUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.listUserService.remove(+id);
  }
  @Get('my-lists')
  getUserLists(@Req() req: Request & { user?: { userId?: number } }) {
    const userId = Number(req.user?.userId);
    return this.listUserService.getListsForUser(userId);
  }
}
