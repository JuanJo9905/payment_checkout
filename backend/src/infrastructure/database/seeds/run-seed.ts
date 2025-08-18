import { DataSource } from 'typeorm';
import { AppDataSource } from '../typeorm.config';
import { ProductSeed } from './product.seed';

async function runSeeds() {
  try {
    console.log('Ìº± Starting database seeding...');
    
    await AppDataSource.initialize();
    console.log('Ì≥¶ Database connection established');

    await ProductSeed.run(AppDataSource);
    
    console.log('‚úÖ Database seeding completed successfully!');
  } catch (error) {
    console.error('‚ùå Error during seeding:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log('Ì≥¶ Database connection closed');
  }
}

if (require.main === module) {
  runSeeds();
}
