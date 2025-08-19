import { SetMetadata } from '@nestjs/common';

export const REQUIRE_API_KEY = 'require-api-key';
export const RequireApiKey = () => SetMetadata(REQUIRE_API_KEY, true);