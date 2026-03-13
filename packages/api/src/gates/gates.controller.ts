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
import { GatesService } from './gates.service';
import { CreateGateDto } from './dto/create-gate.dto';
import { UpdateGateDto } from './dto/update-gate.dto';
import { AssignHuntersDto } from './dto/assign-hunters.dto';
import { ClearGateDto } from './dto/clear-gate.dto';

@ApiTags('gates')
@Controller('gates')
export class GatesController {
  constructor(private readonly service: GatesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all gates' })
  @ApiResponse({ status: 200, description: 'List of all gates' })
  findAll() {
    return this.service.findAll();
  }

  // Static routes BEFORE parameterized routes
  @Get('active')
  @ApiOperation({ summary: 'Get all active gates' })
  @ApiResponse({ status: 200, description: 'Active gates' })
  findActive() {
    return this.service.findActive();
  }

  @Get('breaks')
  @ApiOperation({ summary: 'Get all dungeon break gates' })
  @ApiResponse({ status: 200, description: 'Dungeon break gates' })
  findBreaks() {
    return this.service.findDungeonBreaks();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a gate by ID' })
  @ApiResponse({ status: 200, description: 'Gate found' })
  @ApiResponse({ status: 404, description: 'Gate not found' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new gate' })
  @ApiResponse({ status: 201, description: 'Gate created' })
  create(@Body() dto: CreateGateDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a gate' })
  @ApiResponse({ status: 200, description: 'Gate updated' })
  @ApiResponse({ status: 404, description: 'Gate not found' })
  update(@Param('id') id: string, @Body() dto: UpdateGateDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign hunters to a gate' })
  @ApiResponse({ status: 200, description: 'Hunters assigned' })
  @ApiResponse({ status: 404, description: 'Gate not found' })
  assign(@Param('id') id: string, @Body() dto: AssignHuntersDto) {
    return this.service.assign(id, dto);
  }

  @Patch(':id/clear')
  @ApiOperation({ summary: 'Clear a gate' })
  @ApiResponse({ status: 200, description: 'Gate cleared' })
  @ApiResponse({ status: 400, description: 'Gate is not active' })
  @ApiResponse({ status: 404, description: 'Gate not found' })
  clear(@Param('id') id: string, @Body() dto: ClearGateDto) {
    return this.service.clear(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a gate' })
  @ApiResponse({ status: 204, description: 'Gate deleted' })
  @ApiResponse({ status: 404, description: 'Gate not found' })
  delete(@Param('id') id: string) {
    this.service.delete(id);
  }
}
