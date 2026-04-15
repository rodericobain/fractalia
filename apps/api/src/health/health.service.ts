import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../common/queues/redis.provider';

@Injectable()
export class HealthService {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis
  ) {}

  async check() {
    const dbCheck = await this.dataSource.query('SELECT 1 AS healthy');
    const redisCheck = await this.redisClient.ping();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      checks: {
        postgres: dbCheck[0]?.healthy === 1,
        redis: redisCheck === 'PONG'
      }
    };
  }
}
