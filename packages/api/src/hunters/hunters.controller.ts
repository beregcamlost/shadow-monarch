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
import { HuntersService } from './hunters.service';
import { CreateHunterDto } from './dto/create-hunter.dto';
import { UpdateHunterDto } from './dto/update-hunter.dto';

@ApiTags('hunters')
@Controller('hunters')
export class HuntersController {
  constructor(private readonly service: HuntersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all hunters' })
  @ApiResponse({ status: 200, description: 'List of all hunters' })
  findAll() {
    return this.service.findAll();
  }

  @Get('rankings')
  @ApiOperation({ summary: 'Get hunters ranked by level descending' })
  @ApiResponse({ status: 200, description: 'Hunters sorted by level descending' })
  getRankings() {
    return this.service.findRankings();
  }

  @Get('by-rank/:rank')
  @ApiOperation({ summary: 'Get hunters filtered by rank' })
  @ApiResponse({ status: 200, description: 'Hunters with the specified rank' })
  getByRank(@Param('rank') rank: string) {
    return this.service.findByRank(rank);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a hunter by ID' })
  @ApiResponse({ status: 200, description: 'Hunter found' })
  @ApiResponse({ status: 404, description: 'Hunter not found' })
  findById(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new hunter' })
  @ApiResponse({ status: 201, description: 'Hunter created' })
  create(@Body() dto: CreateHunterDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a hunter' })
  @ApiResponse({ status: 200, description: 'Hunter updated' })
  @ApiResponse({ status: 404, description: 'Hunter not found' })
  update(@Param('id') id: string, @Body() dto: UpdateHunterDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a hunter' })
  @ApiResponse({ status: 204, description: 'Hunter deleted' })
  @ApiResponse({ status: 404, description: 'Hunter not found' })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
