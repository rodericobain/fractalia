import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromptEntity } from '../../database/entities';
import { PromptsController } from './prompts.controller';
import { PromptsService } from './prompts.service';

@Module({
  imports: [TypeOrmModule.forFeature([PromptEntity])],
  providers: [PromptsService],
  controllers: [PromptsController],
  exports: [PromptsService]
})
export class PromptsModule {}
