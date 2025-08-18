import React from 'react';
import { ShoppingBag, CreditCard, CheckCircle } from 'lucide-react';
import { useAppSelector } from '../../store/hooks/hooks';

// Estado global con Redux
const Header: React.FC = () => {
  const { currentStep } = useAppSelector(state => state.ui);
  const { item } = useAppSelector(state => state.cart);
  
  // Definicion y calculo de pasos
  const steps = [
    { key: 'product', label: 'Products', icon: ShoppingBag },
    { key: 'payment', label: 'Payment', icon: CreditCard },
    { key: 'summary', label: 'Summary', icon: CheckCircle },
    { key: 'status', label: 'Complete', icon: CheckCircle },
  ];
  const getCurrentStepIndex = () => {
    return steps.findIndex(step => step.key === currentStep);
  };

  const currentStepIndex = getCurrentStepIndex();
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-900">
              Checkout App
            </h1>
            {/* Visualizacion de los productos en el carrito*/}
            {item && (
              <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                {item.quantity} item{item.quantity !== 1 ? 's' : ''} in cart
              </div>
            )}
          </div>

          {/* Indicador del progreso */}
          <div className="hidden sm:flex items-center space-x-2">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;
              
              return (
                <div
                  key={step.key}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm 
                    ${isActive ? 'bg-blue-100 text-blue-800' : isCompleted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;