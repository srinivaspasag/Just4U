import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const rawUrl = process.env.DATABASE_URL || '';
const cleanUrl = rawUrl.trim().replace(/^`(.*)`$/, '$1').replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');

export const pool = new Pool({
  connectionString: cleanUrl || '',
  ssl: {
    rejectUnauthorized: false,
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});
