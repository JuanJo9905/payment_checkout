import { DataSource } from 'typeorm';
import { ProductEntity } from '../entities/product.entity';

export class ProductSeed {
  public static async run(dataSource: DataSource): Promise<void> {
    const productRepository = dataSource.getRepository(ProductEntity);

    const existingProducts = await productRepository.count();
    if (existingProducts > 0) {
      console.log('Products already seeded, skipping...');
      return;
    }

    const products = [
      {
        name: 'MacBook Pro 16" M3 Pro',
        description: 'Potente laptop profesional con chip M3 Pro, 18GB de RAM y 512GB de almacenamiento SSD.',
        price: 2499.99,
        stock: 15,
        imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=400&fit=crop',
      },
      {
        name: 'iPhone 15 Pro Max 256GB',
        description: 'El iPhone más avanzado con chip A17 Pro y sistema de cámaras Pro.',
        price: 1199.99,
        stock: 25,
        imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=400&fit=crop',
      },
      {
        name: 'iPad Pro 12.9" M2',
        description: 'Tablet profesional con chip M2 y pantalla Liquid Retina XDR.',
        price: 1099.99,
        stock: 20,
        imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=400&fit=crop',
      },
      {
        name: 'AirPods Pro (2ª generación)',
        description: 'Auriculares inalámbricos con cancelación activa de ruido.',
        price: 249.99,
        stock: 50,
        imageUrl: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&h=400&fit=crop',
      },
      {
        name: 'Apple Watch Series 9 GPS',
        description: 'Reloj inteligente con pantalla Always-On más brillante.',
        price: 399.99,
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=500&h=400&fit=crop',
      },
    ];

    const productEntities = products.map(product => {
      const entity = new ProductEntity();
      entity.name = product.name;
      entity.description = product.description;
      entity.price = product.price;
      entity.stock = product.stock;
      entity.imageUrl = product.imageUrl;
      return entity;
    });

    await productRepository.save(productEntities);
    console.log(`✅ Successfully seeded ${products.length} products`);
  }
}
