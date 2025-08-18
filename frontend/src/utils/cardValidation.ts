import cardValidator from 'card-validator';
export type CardType = 'visa' | 'mastercard' | null;
export const detectCardType = (number: string): CardType => {
  const cleanNumber = number.replace(/\D/g, '');
  // Visa: Empieza con 4
  if (/^4/.test(cleanNumber)) {
    return 'visa';
  }
  // MasterCard: Empieza con 5 o 2221-2720
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
    return 'mastercard';
  }
  return null;
};

export const validateCardNumber = (number: string): { isValid: boolean; type: CardType } => {
  const validation = cardValidator.number(number);
  const type = detectCardType(number);
  return {
    isValid: validation.isValid,
    type,
  };
};

export const validateExpirationDate = (expiry: string): boolean => {
  const validation = cardValidator.expirationDate(expiry);
  return validation.isValid;
};

export const validateCVV = (cvv: string, cardType?: CardType): boolean => {
  const validation = cardValidator.cvv(cvv);
  return validation.isValid;
};

export interface PaymentFormData {
  number: string;
  expiry: string;
  cvv: string;
  holderName: string;
}
// Recibe el objeto formData con la información para su validación 
export const validatePaymentForm = (
  formData: PaymentFormData
): {
  isValid: boolean;
  errors: {
    number?: string;
    expiry?: string;
    cvv?: string;
    holderName?: string;
  };
} => {
  const errors: {
    number?: string;
    expiry?: string;
    cvv?: string;
    holderName?: string;
  } = {};

  const { number, expiry, cvv, holderName } = formData;

  const { isValid: numberValid, type: cardType } = validateCardNumber(number);
  if (!numberValid) {
    errors.number = 'Número de tarjeta inválido';
  }

  const expiryValid = validateExpirationDate(expiry);
  if (!expiryValid) {
    errors.expiry = 'Fecha de expiración inválida';
  }

  const cvvValid = validateCVV(cvv, cardType);
  if (!cvvValid) {
    errors.cvv = 'CVV inválido';
  }

  if (!holderName.trim()) {
    errors.holderName = 'Nombre del titular requerido';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const formatCardNumber = (value: string): string => {
  const cleanValue = value.replace(/\D/g, '');
  const groups = cleanValue.match(/.{1,4}/g) || [];
  return groups.join(' ').substring(0, 19); // Max 16 digitos + 3 espacios
};

export const formatExpiryDate = (value: string): string => {
  const cleanValue = value.replace(/\D/g, '');
  if (cleanValue.length >= 2) {
    return cleanValue.substring(0, 2) + '/' + cleanValue.substring(2, 2);
  }
  return cleanValue;
};


export const cardValidations = {
  detectCardType,
  validateCardNumber,
  validateExpirationDate,
  validateCVV,
  formatCardNumber,
  formatExpiryDate,
  validatePaymentForm,
};