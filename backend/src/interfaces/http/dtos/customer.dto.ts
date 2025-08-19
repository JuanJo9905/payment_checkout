import { IsNotEmpty, IsEmail, IsString, IsOptional, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ description: 'Customer full name', example: 'Juan Pérez' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 100)
  fullName: string;

  @ApiProperty({ description: 'Customer email', example: 'juan@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Phone number', example: '+573001234567' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+57[0-9]{10}$/, { message: 'Phone must be Colombian format (+573001234567)' })
  phone: string;

  @ApiPropertyOptional({ description: 'Document type', example: 'CC' })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiPropertyOptional({ description: 'Document number', example: '12345678' })
  @IsOptional()
  @IsString()
  documentNumber?: string;
}

export class UpdateAddressDto {
  @ApiProperty({ description: 'Street address', example: 'Calle 123 #45-67' })
  @IsNotEmpty()
  @IsString()
  @Length(5, 200)
  street: string;

  @ApiProperty({ description: 'City', example: 'Bogotá' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 50)
  city: string;

  @ApiProperty({ description: 'Department/State', example: 'Cundinamarca' })
  @IsNotEmpty()
  @IsString()
  @Length(2, 50)
  department: string;

  @ApiProperty({ description: 'Postal code', example: '110111' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[0-9]{6}$/, { message: 'Postal code must be 6 digits' })
  postalCode: string;

  @ApiPropertyOptional({ description: 'Additional details', example: 'Apt 201' })
  @IsOptional()
  @IsString()
  details?: string;
}

export class CustomerResponseDto {
  @ApiProperty({ description: 'Customer ID' })
  id: string;

  @ApiProperty({ description: 'Full name' })
  fullName: string;

  @ApiProperty({ description: 'Email address' })
  email: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  phone?: string;

  @ApiPropertyOptional({ description: 'Document type' })
  documentType?: string;

  @ApiPropertyOptional({ description: 'Document number' })
  documentNumber?: string;

  @ApiPropertyOptional({ description: 'Address information' })
  address?: {
    street: string;
    city: string;
    department: string;
    postalCode: string;
    details?: string;
  };

  @ApiPropertyOptional({ description: 'Creation date' })
  createdAt?: Date;
}