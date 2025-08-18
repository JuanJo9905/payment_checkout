# Payment Checkout API

Backend API para procesamiento de pagos con integraci√≥n a Wompi, construido con Arquitectura Hexagonal y Railway Oriented Programming.

## Ì∫Ä Inicio R√°pido

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Levantar base de datos
npm run docker:dev

# Ejecutar migraciones
npm run migration:run

# Sembrar datos
npm run seed:run

# Iniciar en desarrollo
npm run start:dev
```

## Ì≥ö Documentaci√≥n

- API Documentation: http://localhost:3000/api/docs
- Database Schema: Ver diagramas en /docs
- Architecture: Hexagonal + Railway Oriented Programming

## Ì∑™ Testing

```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Tests E2E
npm run test:e2e
```

## Ì∞≥ Docker

```bash
# Desarrollo
npm run docker:dev

# Producci√≥n
npm run docker:up
```

## Ìª†Ô∏è Stack Tecnol√≥gico

- NestJS 10.0.0
- TypeScript 5.3.0
- PostgreSQL + TypeORM
- Wompi API Integration
- Docker & Docker Compose
- Jest Testing Framework
