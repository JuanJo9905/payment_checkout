// src/utils/__tests__/validators.test.ts
import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePhone,
  validateRequired,
  validateDeliveryForm,
  validatePaymentForm,
} from '../validators';

describe('validators', () => {
  describe('validateEmail', () => {
    it('should validate correct emails', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user+tag@domain.co.uk')).toBe(true);
    });

    it('should invalidate incorrect emails', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
    });
  });

  describe('validateDeliveryForm', () => {
    const validData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      address: '123 Main St',
      city: 'Anytown',
      zipCode: '12345',
    };

    it('should validate correct delivery data', () => {
      const result = validateDeliveryForm(validData);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should invalidate missing required fields', () => {
      const result = validateDeliveryForm({
        ...validData,
        fullName: '',
        email: '',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.fullName).toBeTruthy();
      expect(result.errors.email).toBeTruthy();
    });
  });
});