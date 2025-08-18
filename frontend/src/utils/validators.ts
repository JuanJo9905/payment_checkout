import {cardValidations} from './cardValidation';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10;
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validateMinLength = (value: string, minLength: number): boolean => {
  return value.trim().length >= minLength;
};

export const validateZipCode = (zipCode: string): boolean => {
  const cleaned = zipCode.replace(/\D/g, '');
  return cleaned.length >= 5;
};

// Form validation schemas
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateDeliveryForm = (data: {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!validateRequired(data.fullName)) {
    errors.fullName = 'Full name is required';
  } else if (!validateMinLength(data.fullName, 2)) {
    errors.fullName = 'Full name must be at least 2 characters';
  }

  if (!validateRequired(data.email)) {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email)) {
    errors.email = 'Please enter a valid email';
  }

  if (!validateRequired(data.phone)) {
    errors.phone = 'Phone number is required';
  } else if (!validatePhone(data.phone)) {
    errors.phone = 'Please enter a valid phone number';
  }

  if (!validateRequired(data.address)) {
    errors.address = 'Address is required';
  } else if (!validateMinLength(data.address, 5)) {
    errors.address = 'Address must be at least 5 characters';
  }

  if (!validateRequired(data.city)) {
    errors.city = 'City is required';
  }

  if (!validateRequired(data.zipCode)) {
    errors.zipCode = 'ZIP code is required';
  } else if (!validateZipCode(data.zipCode)) {
    errors.zipCode = 'Please enter a valid ZIP code';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validatePaymentForm = (data: {
  number: string;
  expiry: string;
  cvv: string;
  holderName: string;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  const cardValidation = cardValidations.validateCardNumber(data.number);
  if (!validateRequired(data.number)) {
    errors.number = 'Card number is required';
  } else if (!cardValidation.isValid) {
    errors.number = 'Please enter a valid card number';
  } else if (!cardValidation.type) {
    errors.number = 'Only Visa and MasterCard are accepted';
  }

  if (!validateRequired(data.expiry)) {
    errors.expiry = 'Expiration date is required';
  } else if (!cardValidations.validateExpirationDate(data.expiry)) {
    errors.expiry = 'Please enter a valid expiration date';
  }

  if (!validateRequired(data.cvv)) {
    errors.cvv = 'CVV is required';
  } else if (!cardValidations.validateCVV(data.cvv, cardValidation.type)) {
    errors.cvv = 'Please enter a valid CVV';
  }

  if (!validateRequired(data.holderName)) {
    errors.holderName = 'Cardholder name is required';
  } else if (!validateMinLength(data.holderName, 2)) {
    errors.holderName = 'Cardholder name must be at least 2 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};