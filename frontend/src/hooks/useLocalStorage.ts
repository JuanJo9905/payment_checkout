import { useState, useEffect } from 'react';

// Hook personalizado para la persistencia de estado en el navegador
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  // Get de localStorage y luego convertir a json o retornar el valor inicial
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error leyendo la llave almacenada "${key}":`, error);
      return initialValue;
    }
  });

  // Guarda el valor en localStorage como json, si el valor es undefined borra la llave 
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;      
      setStoredValue(valueToStore);      
      if (valueToStore === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error guardando la llave "${key}":`, error);
    }
  };
  return [storedValue, setValue];
}