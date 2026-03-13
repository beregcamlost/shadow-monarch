import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ShadowArmyService } from './shadow-army.service';
import { CreateSoldierDto } from './dto/create-soldier.dto';
import { UpdateSoldierDto } from './dto/update-soldier.dto';
import { ExtractSoldierDto } from './dto/extract-soldier.dto';

@ApiTags('shadow-army')
@Controller('shadow-army')
export class ShadowArmyController {
  constructor(private readonly service: ShadowArmyService) {}

  @Get()
  @ApiOperation({ summary: 'Get all shadow soldiers' })
  @ApiResponse({ status: 200, description: 'List of all shadow soldiers' })
  findAll() {
    return this.service.findAll();
  }

  // Static routes BEFORE parameterized routes
  @Get('by-rank')
  @ApiOperation({ summary: 'Get soldiers grouped or filtered by rank' })
  @ApiQuery({ name: 'rank', required: false, description: 'Filter by rank' })
  @ApiResponse({ status: 200, description: 'Soldiers by rank' })
  findByRank(@Query('rank') rank?: string) {
    return this.service.findByRank(rank);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get shadow soldier by ID' })
  @ApiResponse({ status: 200, description: 'Shadow soldier found' })
  @ApiResponse({ status: 404, description: 'Shadow soldier not found' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a shadow soldier' })
  @ApiResponse({ status: 201, description: 'Shadow soldier created' })
  create(@Body() dto: CreateSoldierDto) {
    return this.service.create(dto);
  }

  @Post('extract')
  @ApiOperation({ summary: 'Extract a shadow soldier from a monster' })
  @ApiResponse({ status: 201, description: 'Shadow soldier extracted' })
  @ApiResponse({ status: 409, description: 'Soldier name already exists' })
  extract(@Body() dto: ExtractSoldierDto) {
    return this.service.extract(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a shadow soldier' })
  @ApiResponse({ status: 200, description: 'Shadow soldier updated' })
  @ApiResponse({ status: 404, description: 'Shadow soldier not found' })
  update(@Param('id') id: string, @Body() dto: UpdateSoldierDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a shadow soldier' })
  @ApiResponse({ status: 204, description: 'Shadow soldier deleted' })
  @ApiResponse({ status: 404, description: 'Shadow soldier not found' })
  delete(@Param('id') id: string) {
    this.service.delete(id);
  }
}
