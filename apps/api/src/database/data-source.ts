import 'dotenv/config';
import { DataSource } from 'typeorm';
import { AppEntities } from './entities';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST ?? 'localhost',
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  username: process.env.POSTGRES_USER ?? 'fractal',
  password: process.env.POSTGRES_PASSWORD ?? 'fractal_password',
  database: process.env.POSTGRES_DB ?? 'fractal_sales_ops',
  entities: AppEntities,
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: false
});

export default dataSource;
