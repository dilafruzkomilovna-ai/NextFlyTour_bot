import { Controller, Post, Get, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class ChatDto {
  @ApiProperty()
  @IsString()
  message!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  conversationId?: string;
}

@ApiTags('ai')
@ApiBearerAuth('JWT')
@Controller({ path: 'ai', version: '1' })
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send message to AI' })
  chat(@CurrentUser() user: User, @Body() dto: ChatDto) {
    return this.aiService.chat(user.id, dto.message, dto.conversationId);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get my conversations' })
  getConversations(@CurrentUser() user: User) {
    return this.aiService.getUserConversations(user.id);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get conversation detail' })
  getConversation(@CurrentUser() user: User, @Param('id') id: string) {
    return this.aiService.getConversation(user.id, id);
  }

  @Delete('conversations/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete conversation' })
  deleteConversation(@CurrentUser() user: User, @Param('id') id: string) {
    return this.aiService.deleteConversation(user.id, id);
  }
}
