import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateGateDto } from './create-gate.dto';

export class UpdateGateDto extends PartialType(CreateGateDto) {
  @ApiPropertyOptional({ enum: ['Active', 'Cleared', 'Failed'] })
  @IsOptional()
  @IsEnum(['Active', 'Cleared', 'Failed'])
  status?: 'Active' | 'Cleared' | 'Failed';
}
