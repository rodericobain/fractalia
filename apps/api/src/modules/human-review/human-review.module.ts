import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HumanTaskEntity } from '../../database/entities';
import { HumanReviewController } from './human-review.controller';
import { HumanReviewService } from './human-review.service';

@Module({
  imports: [TypeOrmModule.forFeature([HumanTaskEntity])],
  providers: [HumanReviewService],
  controllers: [HumanReviewController],
  exports: [HumanReviewService]
})
export class HumanReviewModule {}
