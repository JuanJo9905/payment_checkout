#!/bin/bash

echo "Ì¥ç Verificando Fase 1 - Core Funcional..."

# Verificar archivos cr√≠ticos
files_to_check=(
  "src/infrastructure/database/entities/product.entity.ts"
  "src/infrastructure/database/entities/customer.entity.ts"
  "src/infrastructure/database/typeorm.config.ts"
  "src/infrastructure/database/migrations/1692000001000-CreateInitialTables.ts"
  "src/infrastructure/repositories/product.repository.ts"
  "src/application/use-cases/get-products.use-case.ts"
  "src/application/use-cases/create-transaction.use-case.ts"
  "src/domain/entities/transaction.entity.ts"
  "src/shared/utils/result.ts"
  "src/shared/utils/railway.ts"
)

missing_files=0
for file in "${files_to_check[@]}"; do
  if [ ! -f "$file" ]; then
    echo "‚ùå Falta: $file"
    missing_files=$((missing_files + 1))
  else
    echo "‚úÖ Existe: $file"
  fi
done

if [ $missing_files -eq 0 ]; then
  echo ""
  echo "Ìæâ ¬°Fase 1 completada exitosamente!"
  echo ""
  echo "Ì¥Ñ Pr√≥ximos pasos:"
  echo "   1. npm run docker:dev        # Levantar PostgreSQL"
  echo "   2. npm run migration:run     # Crear tablas"
  echo "   3. npm run seed:run          # Crear productos"
  echo "   4. npm run start:dev         # Iniciar API"
  echo ""
  echo "Ì≥ñ Documentaci√≥n: http://localhost:3000/api/docs"
else
  echo ""
  echo "‚ö†Ô∏è  Faltan $missing_files archivos. Revisa la ejecuci√≥n del script."
fi
