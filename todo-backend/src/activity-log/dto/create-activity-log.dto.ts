import { IsNotEmpty } from 'class-validator';

export class CreateActivityLogDto {
  @IsNotEmpty()
  userId: number;

  @IsNotEmpty()
  todoListId: number;

  @IsNotEmpty()
  action: string;
}
