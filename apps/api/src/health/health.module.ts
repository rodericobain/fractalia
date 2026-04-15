import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisProvider } from '../common/queues/redis.provider';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  imports: [TypeOrmModule.forFeature([])],
  providers: [HealthService, RedisProvider],
  controllers: [HealthController],
  exports: [HealthService]
})
export class HealthModule {}
