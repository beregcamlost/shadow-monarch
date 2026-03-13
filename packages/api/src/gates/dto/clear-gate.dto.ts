import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ClearGateDto {
  @ApiProperty()
  @IsString()
  guildId: string;
}
