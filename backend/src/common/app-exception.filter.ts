import { ArgumentsHost, BadRequestException, Catch, ConflictException, HttpException, NotFoundException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '@prisma/client';

function toHttp(e: unknown): unknown {
  if (e instanceof HttpException || !(e instanceof Prisma.PrismaClientKnownRequestError)) return e;
  switch (e.code) {
    case 'P2002': return new ConflictException('A record with these values already exists');
    case 'P2025': return new NotFoundException('Record not found');
    case 'P2003': return new BadRequestException('A related record does not exist');
    default: return e;
  }
}

@Catch()
export class AppExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    super.catch(toHttp(exception), host);
  }
}
