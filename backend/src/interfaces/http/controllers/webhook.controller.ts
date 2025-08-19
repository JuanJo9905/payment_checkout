import { Controller, Post, Body, Headers, Logger, HttpCode, HttpStatus, UseGuards, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiHeader } from '@nestjs/swagger';
import { HandleWompiWebhookUseCase } from '../../../application/use-cases/handle-wompi-webhook.use-case';
import { WebhookDto } from '../dtos/process-payment.dto';
import { RequireApiKey } from '../../../shared/decorators/api-key.decorator';
import { ApiKeyGuard } from '../../../shared/guards/api-key.guard';

@ApiTags('Webhooks')
@Controller('api/webhooks')
@UseGuards(ApiKeyGuard)
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly handleWompiWebhookUseCase: HandleWompiWebhookUseCase,
  ) {}

  @Post('wompi')
  @HttpCode(HttpStatus.OK)
  @RequireApiKey()
  @ApiOperation({ 
    summary: 'Handle Wompi webhook notifications',
    description: 'Processes webhook notifications from Wompi payment gateway. This endpoint receives payment status updates and automatically handles post-payment actions like creating deliveries and updating stock.'
  })
  @ApiHeader({
    name: 'x-signature',
    description: 'Wompi webhook signature for verification',
    required: true
  })
  @ApiHeader({
    name: 'x-timestamp',
    description: 'Unix timestamp when webhook was sent',
    required: true
  })
  @ApiBody({
    description: 'Wompi webhook payload',
    type: WebhookDto
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully'
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid webhook payload or signature'
  })
  async handleWompiWebhook(
    @Body() webhookData: WebhookDto,
    @Headers('x-signature') signature?: string,
    @Headers('x-timestamp') timestamp?: string,
  ) {
    try {
      this.logger.log(`Received Wompi webhook: ${webhookData.event} for transaction: ${webhookData.data?.transaction?.id}`);

      // Validate required headers
      if (!signature) {
        this.logger.error('Missing x-signature header');
        throw new BadRequestException('Missing webhook signature');
      }

      if (!timestamp) {
        this.logger.error('Missing x-timestamp header');
        throw new BadRequestException('Missing webhook timestamp');
      }

      // Convert to string for signature verification
      const payload = JSON.stringify(webhookData);

      // Execute webhook handling use case
      const result = await this.handleWompiWebhookUseCase.execute({
        payload,
        signature,
        timestamp,
        webhookData
      });

      if (result.isFailure) {
        this.logger.error(`Webhook processing failed: ${result.error}`);
        
        if (result.error.includes('signature')) {
          throw new UnauthorizedException('Invalid webhook signature');
        }
        
        throw new BadRequestException(`Webhook processing failed: ${result.error}`);
      }

      const webhookResult = result.value;
      
      this.logger.log(`Webhook processed successfully for transaction: ${webhookResult.transaction.id}`);

      return {
        success: true,
        message: 'Webhook processed successfully',
        data: {
          transactionId: webhookResult.transaction.id,
          status: webhookResult.status.value,
          deliveryCreated: webhookResult.deliveryCreated,
          stockUpdated: webhookResult.stockUpdated
        }
      };

    } catch (error) {
      this.logger.error(`Webhook processing error: ${error.message}`, error.stack);
      
      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      throw new BadRequestException(`Webhook processing failed: ${error.message}`);
    }
  }
}
