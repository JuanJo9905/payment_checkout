import { Controller, Get } from '@nestjs/common';

@Controller('test')  // Cambiar de 'api/test' a solo 'test'
export class TestController {
  @Get()
  test() {
    return { message: 'Test controller works!', endpoint: '/api/test' };
  }
}
