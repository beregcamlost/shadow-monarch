import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignHuntersDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  hunterIds: string[];
}
