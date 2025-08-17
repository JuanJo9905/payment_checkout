import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get()
  getHello() {
    return {
      message: 'Payment Checkout API',
      version: '1.0.0',
      docs: '/api/docs',
    };
  }
}