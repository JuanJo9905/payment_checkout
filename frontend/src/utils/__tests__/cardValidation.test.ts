// src/utils/__tests__/cardValidation.test.ts
import { describe, it, expect } from 'vitest';
import {
  detectCardType,
  validateCardNumber,
  validateExpirationDate,
  validateCVV,
  formatCardNumber,
  formatExpiryDate,
} from '../cardValidation';

describe('cardValidation', () => {
  describe('detectCardType', () => {
    it('should detect Visa cards', () => {
      expect(detectCardType('4111111111111111')).toBe('visa');
      expect(detectCardType('4000')).toBe('visa');
    });

    it('should detect MasterCard cards', () => {
      expect(detectCardType('5555555555554444')).toBe('mastercard');
      expect(detectCardType('2221000000000009')).toBe('mastercard');
    });

    it('should return null for unknown cards', () => {
      expect(detectCardType('3111111111111111')).toBe(null);
      expect(detectCardType('1234')).toBe(null);
    });
  });

  describe('validateCardNumber', () => {
    it('should validate correct card numbers', () => {
      const result = validateCardNumber('4111111111111111');
      expect(result.isValid).toBe(true);
      expect(result.type).toBe('visa');
    });

    it('should invalidate incorrect card numbers', () => {
      const result = validateCardNumber('4111111111111112');
      expect(result.isValid).toBe(false);
    });
  });

  describe('formatCardNumber', () => {
    it('should format card numbers with spaces', () => {
      expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
      expect(formatCardNumber('411111')).toBe('4111 11');
    });

    it('should limit to 19 characters', () => {
      expect(formatCardNumber('41111111111111111111')).toHaveLength(19);
    });
  });

  describe('formatExpiryDate', () => {
    it('should format expiry dates', () => {
      expect(formatExpiryDate('1224')).toBe('12/24');
      expect(formatExpiryDate('12')).toBe('12');
    });
  });
});