// src/components/payment/CreditCardForm.tsx
import React, { useState } from 'react';
import { CreditCard } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import CardTypeDetector from './CardTypeDetector';
import { 
  formatCardNumber, 
  formatExpiryDate, 
  validatePaymentForm,
  type CardType 
} from '../../utils/cardValidation';

// Estructura
interface CreditCardFormProps {
  onSubmit: (cardData: {
    number: string;
    expiry: string;
    cvv: string;
    holderName: string;
    cardType: CardType;
  }) => void;
  loading?: boolean;
}
const CreditCardForm: React.FC<CreditCardFormProps> = ({
  onSubmit,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    holderName: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cardType, setCardType] = useState<CardType>(null);

  const handleInputChange = (field: string, value: string) => {
    let formattedValue = value;

    if (field === 'number') {
      formattedValue = formatCardNumber(value);
    } else if (field === 'expiry') {
      formattedValue = formatExpiryDate(value);
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substr(0, 4);
    }

    setFormData(prev => ({...prev,[field]: formattedValue,}));

    // Limpieza de errores cuando detecta escritura
    if (errors[field]) {
      setErrors(prev => ({...prev,[field]: '',}));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validation = validatePaymentForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onSubmit({
      ...formData,
      cardType,
    });
  };
  // Renderizado
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          label="Card Number"
          type="text"
          value={formData.number}
          onChange={(e) => handleInputChange('number', e.target.value)}
          placeholder="1234 5678 9012 3456"
          error={errors.number}
          maxLength={19}
          leftIcon={<CreditCard className="h-5 w-5 text-gray-400" />}
          rightIcon={
            // Deteccion del tipo de tarjeta
            <CardTypeDetector 
              cardNumber={formData.number} 
              onCardTypeChange={setCardType}
            />
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Expiry Date"
          type="text"
          value={formData.expiry}
          onChange={(e) => handleInputChange('expiry', e.target.value)}
          placeholder="MM/YY"
          error={errors.expiry}
          maxLength={5}
        />
        
        <Input
          label="CVV"
          type="text"
          value={formData.cvv}
          onChange={(e) => handleInputChange('cvv', e.target.value)}
          placeholder="123"
          error={errors.cvv}
          maxLength={4}
        />
      </div>

      <div>
        <Input
          label="Cardholder Name"
          type="text"
          value={formData.holderName}
          onChange={(e) => handleInputChange('holderName', e.target.value)}
          placeholder="John Doe"
          error={errors.holderName}
        />
      </div>

      <div className="pt-4">
        <Button
          type="submit"
          fullWidth
          loading={loading}
          disabled={!cardType}
        >
          Continuar al resumen
        </Button>
      </div>

      <div className="text-xs text-gray-500 text-center">
        <p>Tú información está encriptada</p>
        <p className="mt-1">Aceptamos Visa y MasterCard</p>
      </div>
    </form>
  );
};

export default CreditCardForm;