import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSoldierDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({
    enum: ['Normal', 'Elite', 'Knight', 'Commander', 'Grand Marshal'],
  })
  @IsEnum(['Normal', 'Elite', 'Knight', 'Commander', 'Grand Marshal'])
  rank: 'Normal' | 'Elite' | 'Knight' | 'Commander' | 'Grand Marshal';

  @ApiProperty()
  @IsString()
  originalMonster: string;

  @ApiProperty({ minimum: 1 })
  @IsNumber()
  @Min(1)
  level: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  attack: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  defense: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  speed: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  extractedFrom?: string;
}
