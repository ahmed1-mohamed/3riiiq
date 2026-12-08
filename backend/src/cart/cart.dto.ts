import { IsInt, IsString, Min } from 'class-validator';

export class SetCartItemDto {
  @IsString() variantId: string;
  @IsInt() @Min(0) quantity: number;
}
