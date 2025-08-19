import { IsNotEmpty, IsString, IsNumber, IsEmail, IsOptional, IsIn, Length, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CardDataDto {
  @ApiProperty({ 
    description: 'Card number (16 digits for most cards)', 
    example: '4242424242424242'
  })
  @IsNotEmpty()
  @IsString()
  @Length(13, 19)
  number: string;

  @ApiProperty({ 
    description: 'Expiration month (MM)', 
    example: '12'
  })
  @IsNotEmpty()
  @IsString()
  @Length(2, 2)
  exp_month: string;

  @ApiProperty({ 
    description: 'Expiration year (YY)', 
    example: '25'
  })
  @IsNotEmpty()
  @IsString()
  @Length(2, 2)
  exp_year: string;

  @ApiProperty({ 
    description: 'Card verification code', 
    example: '123'
  })
  @IsNotEmpty()
  @IsString()
  @Length(3, 4)
  cvc: string;

  @ApiProperty({ 
    description: 'Card holder full name', 
    example: 'John Doe'
  })
  @IsNotEmpty()
  @IsString()
  @Length(5, 100)
  card_holder: string;

  @ApiProperty({ 
    description: 'Number of installments for payment', 
    example: 1,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(36)
  installments?: number = 1;
}

export class ProcessPaymentDto {
  @ApiProperty({ 
    description: 'Payment amount in cents (e.g., 150000 = $1,500 COP)', 
    example: 150000
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(100)
  amount_in_cents: number;

  @ApiProperty({ 
    description: 'Currency code', 
    example: 'COP'
  })
  @IsNotEmpty()
  @IsString()
  @IsIn(['COP'])
  currency: string = 'COP';

  @ApiProperty({ 
    description: 'Customer email address', 
    example: 'customer@example.com'
  })
  @IsNotEmpty()
  @IsEmail()
  customer_email: string;

  @ApiProperty({ 
    description: 'Unique reference for the transaction', 
    example: 'ORDER-2025-001',
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  reference?: string;

  @ApiProperty({ 
    description: 'Credit card data for payment', 
    type: CardDataDto
  })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CardDataDto)
  card_data: CardDataDto;

  @ApiProperty({ 
    description: 'Additional customer data', 
    required: false
  })
  @IsOptional()
  customer_data?: any;

  @ApiProperty({ 
    description: 'Shipping address for delivery', 
    required: false
  })
  @IsOptional()
  shipping_address?: any;
}

export class WebhookDto {
  @ApiProperty({ 
    description: 'Webhook event type', 
    example: 'transaction.updated'
  })
  @IsNotEmpty()
  @IsString()
  event: string;

  @ApiProperty({ 
    description: 'Transaction data from webhook'
  })
  @IsNotEmpty()
  data: any;

  @ApiProperty({ 
    description: 'Timestamp when webhook was sent', 
    example: '2025-01-20T10:30:00Z'
  })
  @IsNotEmpty()
  @IsString()
  sent_at: string;

  @ApiProperty({ 
    description: 'Unix timestamp', 
    example: 1642680600
  })
  @IsNotEmpty()
  @IsNumber()
  timestamp: number;
}
