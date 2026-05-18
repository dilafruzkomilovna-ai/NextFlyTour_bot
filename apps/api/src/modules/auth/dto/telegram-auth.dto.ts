import { IsNumber, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TelegramAuthDto {
  @ApiProperty({ example: 123456789 })
  @IsNumber()
  id!: number;

  @ApiProperty({ example: 'John' })
  @IsString()
  first_name!: string;

  @ApiProperty({ example: 'Doe', required: false })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({ example: 'johndoe', required: false })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  photo_url?: string;

  @ApiProperty({ example: 1700000000 })
  @IsNumber()
  auth_date!: number;

  @ApiProperty()
  @IsString()
  hash!: string;
}
