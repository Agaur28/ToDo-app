import { IsNotEmpty } from 'class-validator';

export class CreateListUserDto {
  @IsNotEmpty()
  userId: number;

  @IsNotEmpty()
  todoListId: number;
}
