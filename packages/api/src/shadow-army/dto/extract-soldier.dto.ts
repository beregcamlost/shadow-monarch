import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExtractSoldierDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  originalMonster: string;

  @ApiProperty({
    enum: ['Normal', 'Elite', 'Knight', 'Commander', 'Grand Marshal'],
  })
  @IsEnum(['Normal', 'Elite', 'Knight', 'Commander', 'Grand Marshal'])
  rank: 'Normal' | 'Elite' | 'Knight' | 'Commander' | 'Grand Marshal';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gateId?: string;
}
