import 'reflect-metadata';
import { BadRequestException, Controller, Get, HttpException, Inject, Module, Query } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ApiOperation, ApiQuery, ApiResponse, DocumentBuilder, SwaggerModule, type ApiResponseOptions } from '@nestjs/swagger';
import { ProviderError } from './provider.ts';
import { searchPhrase } from './query.ts';
import type { GifProvider } from '../core/contract.ts';

const GIFS = Symbol('GifProvider');
const success: ApiResponseOptions = {
  status: 200, description: 'Карточка или пустая выдача',
  schema: {
    type: 'object', required: ['gif'],
    properties: {
      gif: {
        type: 'object', nullable: true, required: ['url', 'title', 'source'],
        properties: {
          url: { type: 'string', example: '/media/cat.gif' },
          title: { type: 'string', example: 'Кот моргает' },
          source: { type: 'string', nullable: true, example: null },
        },
      },
    },
  },
};

@Controller('api')
class SearchController {
  constructor(@Inject(GIFS) private readonly search: GifProvider) {}

  @Get('gifs')
  @ApiOperation({ summary: 'Найти одну GIF по фразе' })
  @ApiQuery({ name: 'q', required: true, schema: { type: 'string', minLength: 1, maxLength: 128, example: 'кот' } })
  @ApiResponse(success)
  @ApiResponse({ status: 400, description: 'Введите непустую фразу' })
  @ApiResponse({ status: 502, description: 'Поврежденный ответ поставщика' })
  @ApiResponse({ status: 503, description: 'Поставщик недоступен' })
  async find(@Query('q') q: unknown) {
    const phrase = searchPhrase(q);
    if (!phrase) throw new BadRequestException('Введите фразу длиной от 1 до 128 символов');
    try {
      return { gif: await this.search(phrase) }; // Подключить поиск
    } catch (error) {
      if (error instanceof ProviderError) throw new HttpException(error.message, error.status);
      throw error;
    }
  }
}

export async function createApp(search: GifProvider) {
  @Module({ controllers: [SearchController], providers: [{provide: GIFS, useValue: search}] })
  class AppModule {}
  const app = await NestFactory.create(AppModule, { logger: false });
  const config = new DocumentBuilder().setTitle('Поиск GIF').setVersion('1.0').build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: '/openapi.json' });
  return app;
}