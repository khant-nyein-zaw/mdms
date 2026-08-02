import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsOptional,
  IsObject,
} from 'class-validator';

export class CreateOrderDto {
  @IsUUID('4')
  @IsOptional()
  riderId?: string;

  @IsString()
  @IsNotEmpty()
  senderName!: string;

  @IsString()
  @IsNotEmpty()
  senderAddress!: string;

  @IsString()
  @IsNotEmpty()
  recipientName!: string;

  @IsString()
  @IsNotEmpty()
  recipientAddress!: string;

  @IsObject()
  @IsOptional()
  packageDetails?: object;
}
