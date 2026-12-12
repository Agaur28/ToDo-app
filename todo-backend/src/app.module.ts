import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { TodolistsModule } from './todolists/todolists.module';
import { TaskModule } from './task/task.module';
import { ListUserModule } from './list-user/list-user.module';
import { ActivityLogModule } from './activity-log/activity-log.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Gaur0528',
      database: 'todo_app',
      autoLoadEntities: true,
      // entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, // only for development!
    }),
    UserModule,
    TodolistsModule,
    TaskModule,
    ListUserModule,
    ActivityLogModule,
    AuthModule,
    // other modules...
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
