import { IsInt, IsString, Min } from 'class-validator';

export class UpsertRateDto {
  @IsString() governorate: string;
  @IsInt() @Min(0) price: number;
}
