# Payment Checkout App - Frontend

Una aplicación de checkout completa desarrollada con React, TypeScript y Redux Toolkit que implementa un flujo de pago con integración de tarjetas de crédito.

## 🚀 Características

- **Flujo completo de checkout**: Productos → Pago → Resumen → Estado final
- **Mobile-first design**: Optimizado para dispositivos móviles (mínimo iPhone SE 2020)
- **Redux Toolkit**: Gestión de estado con persistencia en localStorage
- **Validación de tarjetas**: Soporte para Visa y MasterCard con detección automática
- **Componentes reutilizables**: Arquitectura modular y escalable
- **Tests unitarios**: Cobertura >80% con Vitest y Testing Library
- **TypeScript**: Tipado fuerte en toda la aplicación

## 🛠️ Stack Tecnológico

### Frontend
- **React 18.2.0** con TypeScript 5.3.0
- **Vite 5.0.0** como bundler
- **Redux Toolkit 2.0.0** con Redux Persist
- **React Router DOM 6.20.0** para navegación
- **Tailwind CSS 3.4.0** para estilos
- **Axios 1.6.0** para HTTP requests
- **card-validator 9.1.0** para validación de tarjetas

### Testing
- **Vitest 1.0.0** con Testing Library
- **MSW** para mocking de APIs
- **Coverage >80%** obligatorio

## 📦 Instalación

### Prerrequisitos
- Node.js >= 18
- npm o yarn
- Backend ejecutándose en `http://localhost:3001`

### Pasos de instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd payment-checkout-app/frontend
```

2. **Instalar dependencias**
```bash
npm install
# o
yarn install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Editar `.env` con las configuraciones necesarias:
```env
VITE_API_BASE_URL=http://localhost:3001/api
VITE_WOMPI_PUBLIC_KEY=pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7
VITE_WOMPI_PRIVATE_KEY=prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg
VITE_WOMPI_API_URL=https://api-sandbox.co.uat.wompi.dev/v1
```

4. **Ejecutar en modo desarrollo**
```bash
npm run dev
# o
yarn dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🧪 Testing

### Ejecutar tests
```bash
# Tests básicos
npm run test

# Tests con cobertura
npm run test:coverage

# Tests con interfaz web
npm run test:ui
```

### Cobertura requerida
- **Branches**: >80%
- **Functions**: >80%
- **Lines**: >80%
- **Statements**: >80%

## 🏗️ Arquitectura

### Estructura de carpetas
```
src/
├── components/          # Componentes reutilizables
│   ├── common/         # Button, Input, Modal, etc.
│   ├── layout/         # Header, Footer, Layout
│   ├── product/        # ProductCard, ProductList
│   ├── payment/        # CreditCardForm, CardTypeDetector
│   ├── delivery/       # DeliveryForm
│   └── summary/        # OrderSummary, TransactionStatus
├── pages/              # Páginas principales
│   ├── ProductPage/    # Página de productos
│   └── StatusPage/     # Página de estado final
├── store/              # Redux store y slices
│   ├── slices/         # Redux slices
│   └── hooks/          # Typed hooks
├── services/           # API calls
├── utils/              # Utilidades y validadores
├── types/              # TypeScript types
├── constants/          # Constantes de la app
└── test/               # Configuración de tests
```

### Redux Slices

1. **productsSlice**: Gestión de productos y stock
2. **cartSlice**: Carrito de compras con fees
3. **customerSlice**: Información de envío
4. **paymentSlice**: Datos de pago (NO persistido)
5. **uiSlice**: Estado de la interfaz y modales

## 🎯 Flujo de Usuario

### 1. Página de Productos
- Grid responsivo de productos
- Indicador de stock
- Selector de cantidad
- Agregar al carrito

### 2. Modal de Pago
- **Paso 1**: Información de envío
- **Paso 2**: Datos de tarjeta de crédito
- Validación en tiempo real
- Detección automática de Visa/MasterCard

### 3. Resumen (Backdrop)
- Resumen completo del pedido
- Breakdown de precios con fees
- Confirmación de datos
- Procesamiento de pago

### 4. Estado Final
- Resultado de la transacción
- ID de transacción
- Actualización de stock
- Opciones para continuar

## 🔒 Seguridad

- **Datos sensibles**: Las tarjetas NO se persisten en localStorage
- **Validación**: Validación client-side y server-side
- **HTTPS**: Comunicación segura con APIs
- **Sanitización**: Inputs sanitizados y validados

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 640px (iPhone SE como mínimo)
- **Tablet**: 641px - 1024px
- **Desktop**: 1025px+

### Optimizaciones móviles
- Touch-friendly buttons (mín. 44px)
- Modales full-screen en móvil
- Backdrop components para resumen
- Navegación optimizada

## 🚀 Build y Deploy

### Build de producción
```bash
npm run build
# o
yarn build
```

### Preview del build
```bash
npm run preview
# o
yarn preview
```

Los archivos se generan en `/dist` listos para deploy.

## 🐛 Debugging

### Development Tools
- **Redux DevTools**: Para inspeccionar el estado
- **React DevTools**: Para debugging de componentes
- **Console logs**: En development mode

### Common Issues
1. **Backend no conecta**: Verificar que el backend esté en puerto 3001
2. **Tests fallan**: Ejecutar `npm run test:coverage` para ver detalles
3. **Build falla**: Verificar TypeScript errors con `npm run build`

## 📊 Performance

### Optimizaciones implementadas
- **Code splitting**: Chunks separados por vendor/router/redux
- **Lazy loading**: Imágenes con loading="lazy"
- **Memoization**: Componentes optimizados con React.memo
- **Bundle size**: Análisis y optimización del bundle

## 🤝 Contribución

### Reglas de desarrollo
1. **TypeScript strict**: Sin any, tipos completos
2. **Tests obligatorios**: Cobertura >80%
3. **ESLint**: Sin warnings en el build
4. **Commits semánticos**: Usar conventional commits

### Comandos útiles
```bash
# Linting
npm run lint

# Type checking
npx tsc --noEmit

# Build analysis