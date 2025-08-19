import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as crypto from 'crypto';
import { Result } from '../../shared/utils/result';

export interface TokenizeCardRequest {
  number: string;
  exp_month: string;
  exp_year: string;
  cvc: string;
  card_holder: string;
}

export interface TokenizeCardResponse {
  status: string;
  data: {
    id: string;
    created_at: string;
    brand: string;
    name: string;
    last_four: string;
    bin: string;
    exp_year: string;
    exp_month: string;
    card_holder: string;
    expires_at: string;
  };
}

export interface AcceptanceTokenResponse {
  data: {
    presigned_acceptance: {
      acceptance_token: string;
      permalink: string;
      type: string;
    };
    presigned_personal_data_auth: {
      acceptance_token: string;
      permalink: string;
      type: string;
    };
  };
}

export interface ProcessPaymentRequest {
  amount_in_cents: number;
  currency: string;
  customer_email: string;
  reference: string;
  payment_method: {
    type: string;
    token?: string;
    installments?: number;
  };
  acceptance_token: string;
  accept_personal_auth: string;
  customer_data?: {
    phone_number?: string;
    full_name?: string;
  };
  shipping_address?: {
    address_line_1: string;
    address_line_2?: string;
    country: string;
    region: string;
    city: string;
    name?: string;
    phone_number?: string;
    postal_code?: string;
  };
}

export interface ProcessPaymentResponse {
  data: {
    id: string;
    amount_in_cents: number;
    reference: string;
    customer_email: string;
    currency: string;
    payment_method_type: string;
    payment_method: any;
    status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';
    status_message: string;
    created_at: string;
    finalized_at?: string;
    shipping_address?: any;
    redirect_url?: string;
    payment_source_id?: number;
    payment_link_id?: string;
    customer_data?: any;
    bill_id?: string;
    taxes?: any[];
  };
}

export interface TransactionStatusResponse {
  data: {
    id: string;
    amount_in_cents: number;
    reference: string;
    customer_email: string;
    currency: string;
    payment_method_type: string;
    payment_method: any;
    status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';
    status_message: string;
    created_at: string;
    finalized_at?: string;
    shipping_address?: any;
    redirect_url?: string;
    payment_source_id?: number;
    payment_link_id?: string;
    customer_data?: any;
    bill_id?: string;
    taxes?: any[];
  };
}

export interface WebhookPayload {
  event: string;
  data: {
    transaction: ProcessPaymentResponse['data'];
  };
  sent_at: string;
  timestamp: number;
  signature?: {
    properties: string[];
    checksum: string;
  };
}

@Injectable()
export class WompiAdapter {
  private readonly logger = new Logger(WompiAdapter.name);
  private readonly apiClient: AxiosInstance;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly eventsKey: string;
  private readonly integrityKey: string;

  constructor(private readonly configService: ConfigService) {
    const baseURL = this.configService.get<string>('WOMPI_API_URL');
    this.publicKey = this.configService.get<string>('WOMPI_PUBLIC_KEY') || '';
    this.privateKey = this.configService.get<string>('WOMPI_PRIVATE_KEY') || '';
    this.eventsKey = this.configService.get<string>('WOMPI_EVENTS_KEY') || '';
    this.integrityKey = this.configService.get<string>('WOMPI_INTEGRITY_KEY') || '';

    // Validar que todas las variables estén configuradas
    if (!this.publicKey || !this.privateKey || !this.eventsKey || !this.integrityKey || !baseURL) {
      throw new Error('Missing required Wompi configuration. Please check your .env file.');
    }

    this.apiClient = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor para logging
    this.apiClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`Making request to: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor para logging
    this.apiClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`Response from ${response.config.url}: ${response.status}`);
        return response;
      },
      (error) => {
        this.logger.error(`API Error: ${error.response?.status} - ${error.response?.data?.error?.reason || error.message}`);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Obtiene los tokens de aceptación requeridos por Wompi
   */
  async getAcceptanceTokens(): Promise<Result<AcceptanceTokenResponse>> {
    try {
      this.logger.debug('Getting acceptance tokens from Wompi');

      const response = await this.apiClient.get(
        `/merchants/${this.publicKey}`,
        {
          headers: {
            Authorization: `Bearer ${this.publicKey}`,
          },
        }
      );

      return Result.ok(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.reason || error.message;
      this.logger.error(`Failed to get acceptance tokens: ${errorMessage}`);
      return Result.fail(`Failed to get acceptance tokens: ${errorMessage}`);
    }
  }

  /**
   * Tokeniza una tarjeta de crédito de forma segura
   */
  async tokenizeCard(cardData: TokenizeCardRequest): Promise<Result<TokenizeCardResponse>> {
    try {
      this.logger.debug('Tokenizing credit card');

      // Validaciones básicas
      if (!cardData.number || cardData.number.length < 13) {
        return Result.fail('Invalid card number');
      }
      
      if (!cardData.cvc || cardData.cvc.length < 3) {
        return Result.fail('Invalid CVC');
      }

      if (!cardData.card_holder || cardData.card_holder.length < 5) {
        return Result.fail('Card holder name must be at least 5 characters');
      }

      const response = await this.apiClient.post(
        '/tokens/cards',
        {
          number: cardData.number.replace(/\s+/g, ''), // Remove spaces
          exp_month: cardData.exp_month.padStart(2, '0'),
          exp_year: cardData.exp_year,
          cvc: cardData.cvc,
          card_holder: cardData.card_holder,
        },
        {
          headers: {
            Authorization: `Bearer ${this.publicKey}`,
          },
        }
      );

      this.logger.debug(`Card tokenized successfully: ${response.data.data.id}`);
      return Result.ok(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.reason || error.message;
      this.logger.error(`Failed to tokenize card: ${errorMessage}`);
      return Result.fail(`Failed to tokenize card: ${errorMessage}`);
    }
  }

  /**
   * Procesa un pago con Wompi
   */
  async processPayment(paymentData: ProcessPaymentRequest): Promise<Result<ProcessPaymentResponse>> {
    try {
      this.logger.debug(`Processing payment for amount: ${paymentData.amount_in_cents}`);

      // Validaciones
      if (paymentData.amount_in_cents <= 0) {
        return Result.fail('Amount must be greater than 0');
      }

      if (!paymentData.customer_email || !paymentData.customer_email.includes('@')) {
        return Result.fail('Valid customer email is required');
      }

      if (!paymentData.acceptance_token) {
        return Result.fail('Acceptance token is required');
      }

      if (!paymentData.accept_personal_auth) {
        return Result.fail('Personal data acceptance token is required');
      }

      const response = await this.apiClient.post(
        '/transactions',
        paymentData,
        {
          headers: {
            Authorization: `Bearer ${this.privateKey}`,
          },
        }
      );

      this.logger.debug(`Payment processed: ${response.data.data.id} - Status: ${response.data.data.status}`);
      return Result.ok(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.reason || error.message;
      this.logger.error(`Failed to process payment: ${errorMessage}`);
      return Result.fail(`Failed to process payment: ${errorMessage}`);
    }
  }

  /**
   * Consulta el estado de una transacción
   */
  async getTransactionStatus(transactionId: string): Promise<Result<TransactionStatusResponse>> {
    try {
      this.logger.debug(`Getting transaction status for: ${transactionId}`);

      const response = await this.apiClient.get(
        `/transactions/${transactionId}`,
        {
          headers: {
            Authorization: `Bearer ${this.publicKey}`,
          },
        }
      );

      return Result.ok(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.reason || error.message;
      this.logger.error(`Failed to get transaction status: ${errorMessage}`);
      return Result.fail(`Failed to get transaction status: ${errorMessage}`);
    }
  }

  /**
   * Verifica la firma de un webhook de Wompi usando HMAC SHA256
   */
  verifyWebhookSignature(payload: string, signature: string, timestamp: string): Result<boolean> {
    try {
      if (!signature || !timestamp) {
        return Result.fail('Missing signature or timestamp');
      }

      // El formato de la firma incluye timestamp + payload
      const dataToSign = `${timestamp}.${payload}`;
      
      // Generar HMAC SHA256
      const expectedSignature = crypto
        .createHmac('sha256', this.integrityKey)
        .update(dataToSign)
        .digest('hex');

      // Remover prefijo si existe (ej: "v1=")
      const cleanSignature = signature.includes('=') ? signature.split('=')[1] : signature;

      const isValid = crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'hex'),
        Buffer.from(cleanSignature, 'hex')
      );

      if (isValid) {
        this.logger.debug('Webhook signature verified successfully');
      } else {
        this.logger.warn('Invalid webhook signature');
      }

      return Result.ok(isValid);
    } catch (error) {
      this.logger.error(`Failed to verify webhook signature: ${error.message}`);
      return Result.fail(`Failed to verify webhook signature: ${error.message}`);
    }
  }

  /**
   * Maneja la respuesta de un webhook de pago
   */
  async handlePaymentResponse(webhookPayload: WebhookPayload): Promise<Result<ProcessPaymentResponse['data']>> {
    try {
      this.logger.debug(`Handling webhook for transaction: ${webhookPayload.data.transaction.id}`);

      // Validar que el evento sea de transacción
      if (!webhookPayload.event.includes('transaction')) {
        return Result.fail('Invalid webhook event type');
      }

      const transactionData = webhookPayload.data.transaction;

      // Log del estado del pago
      this.logger.log(`Transaction ${transactionData.id} status: ${transactionData.status}`);

      if (transactionData.status === 'APPROVED') {
        this.logger.log(`Payment APPROVED for transaction: ${transactionData.id}`);
      } else if (transactionData.status === 'DECLINED') {
        this.logger.warn(`Payment DECLINED for transaction: ${transactionData.id} - ${transactionData.status_message}`);
      } else if (transactionData.status === 'ERROR') {
        this.logger.error(`Payment ERROR for transaction: ${transactionData.id} - ${transactionData.status_message}`);
      }

      return Result.ok(transactionData);
    } catch (error) {
      this.logger.error(`Failed to handle payment response: ${error.message}`);
      return Result.fail(`Failed to handle payment response: ${error.message}`);
    }
  }

  /**
   * Genera una referencia única para transacciones
   */
  generateTransactionReference(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TXN-${timestamp}-${random}`;
  }

  /**
   * Valida si una tarjeta es válida usando el algoritmo de Luhn
   */
  validateCardNumber(cardNumber: string): boolean {
    const cleanNumber = cardNumber.replace(/\D/g, '');
    
    if (cleanNumber.length < 13 || cleanNumber.length > 19) {
      return false;
    }

    let sum = 0;
    let alternate = false;

    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber.charAt(i), 10);

      if (alternate) {
        digit *= 2;
        if (digit > 9) {
          digit = (digit % 10) + 1;
        }
      }

      sum += digit;
      alternate = !alternate;
    }

    return sum % 10 === 0;
  }

  /**
   * Detecta el tipo de tarjeta (VISA, MASTERCARD, etc.)
   */
  detectCardBrand(cardNumber: string): string {
    const cleanNumber = cardNumber.replace(/\D/g, '');
    
    if (/^4/.test(cleanNumber)) {
      return 'VISA';
    } else if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
      return 'MASTERCARD';
    } else if (/^3[47]/.test(cleanNumber)) {
      return 'AMEX';
    } else if (/^6/.test(cleanNumber)) {
      return 'DISCOVER';
    }
    
    return 'UNKNOWN';
  }
}
