import React, { useEffect } from 'react';

// Estructura el backdrop 
interface BackdropProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  closeOnBackdrop?: boolean;
}

const Backdrop: React.FC<BackdropProps> = ({
  isOpen,
  onClose,
  children,
  closeOnBackdrop = true,
}) => {
  // Evita el scroll de fondo cuando el modal está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto">
      {/* Backdrop*/}
      <div
        className="fixed inset-0 bg-black bg-opacity-75 transition-opacity duration-300"
        onClick={closeOnBackdrop ? onClose : undefined}
      />
      
      {/* Contenido */}
      <div className="relative z-50 flex min-h-full items-end justify-center sm:items-center sm:p-4">
        <div className="relative transform transition-all duration-300 ease-out">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Backdrop;