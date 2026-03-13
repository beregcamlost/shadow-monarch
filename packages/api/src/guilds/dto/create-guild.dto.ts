import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min } from 'class-validator';

export class CreateGuildDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  masterId: string;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  totalGatesCleared: number;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  reputation: number;
}
