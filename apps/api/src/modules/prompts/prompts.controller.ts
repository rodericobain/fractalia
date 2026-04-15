import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { PromptsService } from './prompts.service';

@Controller('prompts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Get()
  @Roles('admin', 'manager', 'agent')
  list() {
    return this.promptsService.list();
  }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: CreatePromptDto) {
    return this.promptsService.create(dto);
  }

  @Patch(':id/activate')
  @Roles('admin', 'manager')
  activate(@Param('id') id: string) {
    return this.promptsService.activate(id);
  }
}
