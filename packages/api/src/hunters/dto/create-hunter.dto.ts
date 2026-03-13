import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { HunterClass, HunterRank } from '../hunter.entity';

export class CreateHunterDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ enum: ['E', 'D', 'C', 'B', 'A', 'S', 'National'] })
  @IsEnum(['E', 'D', 'C', 'B', 'A', 'S', 'National'])
  rank: HunterRank;

  @ApiProperty({
    enum: ['Fighter', 'Mage', 'Healer', 'Assassin', 'Tank', 'Ranger'],
  })
  @IsEnum(['Fighter', 'Mage', 'Healer', 'Assassin', 'Tank', 'Ranger'])
  class: HunterClass;

  @ApiProperty({ minimum: 1 })
  @IsNumber()
  @Min(1)
  level: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  hp: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  mp: number;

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
  agility: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  intelligence: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  sense: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  guildId?: string;

  @ApiProperty()
  @IsBoolean()
  isAwakened: boolean;
}
