// src/todolists/todolist.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { Task } from 'src/task/entities/task.entity';
import { ListUser } from 'src/list-user/entities/list-user.entity';
import { ActivityLog } from 'src/activity-log/entities/activity-log.entity';
import { User } from 'src/user/entities/user.entity';

@Entity()
export class TodoList {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @OneToMany(() => Task, (task) => task.list, { cascade: true })
  tasks: Task[];

  // src/todolist/todolist.entity.ts
  @OneToMany(() => ListUser, (listUser) => listUser.todoList)
  listUsers: ListUser[];

  @OneToMany(() => ActivityLog, (activityLog) => activityLog.todoList)
  activityLogs: ActivityLog[];

  @ManyToOne(() => User, (user) => user.todoLists, { eager: true })
  owner: User;
}
