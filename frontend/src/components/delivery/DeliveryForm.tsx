import React, { useState } from 'react';
import { User, Mail, Phone, MapPin } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateDeliveryForm } from '../../utils/validators';

// Estructura
interface DeliveryFormProps {
  initialData?: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    zipCode: string;
  } | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  loading?: boolean;
}

const DeliveryForm: React.FC<DeliveryFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  // Estado local del formulario
  const [formData, setFormData] = useState({
    fullName: initialData?.fullName || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    city: initialData?.city || '',
    zipCode: initialData?.zipCode || '',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Handler de cambios
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({...prev,[field]: value,}));
    // Limpiar el error al detectar escritura 
    if (errors[field]) {
      setErrors(prev => ({...prev,[field]: '',}));
    }
  };

  // Submit del formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDeliveryForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    onSubmit(formData);
  };

  // Renderizado
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          label="Full Name"
          type="text"
          value={formData.fullName}
          onChange={(e) => handleInputChange('fullName', e.target.value)}
          placeholder="Enter your full name"
          error={errors.fullName}
          leftIcon={<User className="h-5 w-5 text-gray-400" />}
          required
        />
      </div>

      <div>
        <Input
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          placeholder="Enter your email"
          error={errors.email}
          leftIcon={<Mail className="h-5 w-5 text-gray-400" />}
          required
        />
      </div>

      <div>
        <Input
          label="Phone Number"
          type="tel"
          value={formData.phone}
          onChange={(e) => handleInputChange('phone', e.target.value)}
          placeholder="Enter your phone number"
          error={errors.phone}
          leftIcon={<Phone className="h-5 w-5 text-gray-400" />}
          required
        />
      </div>

      <div>
        <Input
          label="Address"
          type="text"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          placeholder="Enter your delivery address"
          error={errors.address}
          leftIcon={<MapPin className="h-5 w-5 text-gray-400" />}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="City"
          type="text"
          value={formData.city}
          onChange={(e) => handleInputChange('city', e.target.value)}
          placeholder="City"
          error={errors.city}
          required
        />
        
        <Input
          label="ZIP Code"
          type="text"
          value={formData.zipCode}
          onChange={(e) => handleInputChange('zipCode', e.target.value)}
          placeholder="ZIP Code"
          error={errors.zipCode}
          required
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          fullWidth
        >
          Cancel
        </Button>
        <Button
          type="submit"
          loading={loading}
          fullWidth
        >
          Continue to Payment
        </Button>
      </div>
    </form>
  );
};

export default DeliveryForm;