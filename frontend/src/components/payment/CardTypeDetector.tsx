import React, { useEffect } from 'react';
import { detectCardType, type CardType } from '../../utils/cardValidation';

// Estructura
interface CardTypeDetectorProps {
  cardNumber: string;
  onCardTypeChange: (cardType: CardType) => void;
}

// Función llamada al detectar el tipo de tarjeta
const CardTypeDetector: React.FC<CardTypeDetectorProps> = ({
  cardNumber,
  onCardTypeChange,
}) => {
  // Deteccion del tipo de tarjeta
  const cardType = detectCardType(cardNumber);
  // llamado al componente padre
  useEffect(() => {
    onCardTypeChange(cardType);
  }, [cardType, onCardTypeChange]);

  if (!cardType && cardNumber.length < 4) {return null;}

  // Renderizado
  const cardLogos = {
    visa: (
      <div className="flex items-center justify-center w-8 h-5 bg-blue-600 text-white text-xs font-bold rounded">
        VISA
      </div>
    ),
    mastercard: (
      <div className="flex items-center justify-center w-8 h-5 bg-red-600 text-white text-xs font-bold rounded">
        MC
      </div>
    ),
  };

  if (!cardType) {
    return (
      <div className="text-xs text-red-500 font-medium">
        Invalid
      </div>
    );
  }

  return cardLogos[cardType];
};

export default CardTypeDetector;