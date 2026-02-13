import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { SaleModule } from './sale/sale.module';
import { RedisModule } from './redis/redis.module';
import { WorkerModule } from './worker/worker.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    RedisModule,
    PrismaModule,
    SaleModule,
    WorkerModule,
  ],
})
export class AppModule {}
