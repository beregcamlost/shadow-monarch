import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GuildsService } from './guilds.service';
import { CreateGuildDto } from './dto/create-guild.dto';
import { UpdateGuildDto } from './dto/update-guild.dto';

@ApiTags('guilds')
@Controller('guilds')
export class GuildsController {
  constructor(private readonly service: GuildsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all guilds' })
  @ApiResponse({ status: 200, description: 'List of all guilds' })
  findAll() {
    return this.service.findAll();
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get guild leaderboard sorted by gates cleared' })
  @ApiResponse({
    status: 200,
    description: 'Guilds sorted by totalGatesCleared descending',
  })
  getLeaderboard() {
    return this.service.getLeaderboard();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a guild by ID' })
  @ApiResponse({ status: 200, description: 'Guild found' })
  @ApiResponse({ status: 404, description: 'Guild not found' })
  findById(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get all members of a guild' })
  @ApiResponse({ status: 200, description: 'Hunters belonging to the guild' })
  @ApiResponse({ status: 404, description: 'Guild not found' })
  getMembers(@Param('id') id: string) {
    return this.service.getMembers(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new guild' })
  @ApiResponse({ status: 201, description: 'Guild created' })
  create(@Body() dto: CreateGuildDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a guild' })
  @ApiResponse({ status: 200, description: 'Guild updated' })
  @ApiResponse({ status: 404, description: 'Guild not found' })
  update(@Param('id') id: string, @Body() dto: UpdateGuildDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a guild' })
  @ApiResponse({ status: 204, description: 'Guild deleted' })
  @ApiResponse({ status: 404, description: 'Guild not found' })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
