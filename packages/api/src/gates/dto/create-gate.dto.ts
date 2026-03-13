import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateGateDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ enum: ['E', 'D', 'C', 'B', 'A', 'S'] })
  @IsEnum(['E', 'D', 'C', 'B', 'A', 'S'])
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

  @ApiProperty({ enum: ['Normal', 'Red', 'Dungeon Break'] })
  @IsEnum(['Normal', 'Red', 'Dungeon Break'])
  type: 'Normal' | 'Red' | 'Dungeon Break';

  @ApiProperty()
  @IsString()
  location: string;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  estimatedMonsters: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assignedHunterIds?: string[];
}
